#define _WIN32_WINNT 0x0A00
#define WIN32_LEAN_AND_MEAN
#define NOMINMAX

#include <winsock2.h>
#include <ws2tcpip.h>
#include <windows.h>
#include <dwmapi.h>
#include <objbase.h>
#include <shellapi.h>
#include <shlobj.h>
#include <shlwapi.h>

#include <atomic>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <string>

#include "WebView2.h"
#include "embedded_assets.h"

#define IDI_APPICON 101
#define IDR_WEBVIEW2_LOADER 201
#define PREFERRED_PORT_START 43127
#define PREFERRED_PORT_END 43135
#define WM_APP_WEBVIEW_READY (WM_APP + 1)

#ifndef DWMWA_USE_IMMERSIVE_DARK_MODE
#define DWMWA_USE_IMMERSIVE_DARK_MODE 20
#endif

static const wchar_t* kWindowClassName = L"QueryCraftNativeWindowClass";
static const wchar_t* kWindowTitle = L"QueryCraft SQL Academy";
static const wchar_t* kAppUserModelId = L"QueryCraft.SQLAcademy.Desktop";
static const wchar_t* kSingleInstanceMutex = L"Local\\QueryCraftSQLAcademy_NativeDesktop_v2";

typedef HRESULT(STDAPICALLTYPE* CreateCoreWebView2EnvWithOptionsFn)(
    PCWSTR browserExecutableFolder,
    PCWSTR userDataFolder,
    ICoreWebView2EnvironmentOptions* environmentOptions,
    ICoreWebView2CreateCoreWebView2EnvironmentCompletedHandler* environmentCreatedHandler);

static std::atomic<bool> g_serverRunning{true};
static unsigned short g_port = 0;
static SOCKET g_listenSock = INVALID_SOCKET;
static HWND g_mainHwnd = nullptr;
static HMODULE g_webview2LoaderMod = nullptr;
static ICoreWebView2Controller* g_webviewController = nullptr;
static ICoreWebView2* g_webview = nullptr;
static bool g_isDarkTheme = false;

// ============================================================================
// Embedded Offline HTTP Server (serves Vite/React/WASM/SQLite assets from RAM)
// ============================================================================

static const EmbeddedAsset* find_asset(const char* req_path) {
    for (size_t i = 0; i < EMBEDDED_ASSET_COUNT; ++i) {
        if (std::strcmp(EMBEDDED_ASSETS[i].path, req_path) == 0) {
            return &EMBEDDED_ASSETS[i];
        }
    }
    return nullptr;
}

static bool has_file_extension(const char* path) {
    const char* last_slash = std::strrchr(path, '/');
    const char* last_dot = std::strrchr(path, '.');
    if (!last_dot) return false;
    if (!last_slash) return true;
    return last_dot > last_slash;
}

static void send_all(SOCKET s, const char* data, size_t len) {
    size_t sent = 0;
    while (sent < len) {
        int chunk = static_cast<int>((len - sent) > 65536 ? 65536 : (len - sent));
        int n = send(s, data + sent, chunk, 0);
        if (n <= 0) break;
        sent += static_cast<size_t>(n);
    }
}

static DWORD WINAPI handle_client(LPVOID param) {
    SOCKET client = static_cast<SOCKET>(reinterpret_cast<ULONG_PTR>(param));
    char buf[4096];
    int received = recv(client, buf, sizeof(buf) - 1, 0);
    if (received <= 0) {
        closesocket(client);
        return 0;
    }
    buf[received] = '\0';

    char method[16] = {0};
    char raw_target[1024] = {0};
    if (std::sscanf(buf, "%15s %1023s", method, raw_target) != 2) {
        closesocket(client);
        return 0;
    }

    bool is_head = (_stricmp(method, "HEAD") == 0);
    if (_stricmp(method, "GET") != 0 && !is_head) {
        const char* err =
            "HTTP/1.1 405 Method Not Allowed\r\nConnection: close\r\nContent-Length: 0\r\n\r\n";
        send_all(client, err, std::strlen(err));
        closesocket(client);
        return 0;
    }

    char* qmark = std::strchr(raw_target, '?');
    if (qmark) *qmark = '\0';

    if (std::strncmp(raw_target, "/api/", 5) == 0) {
        const char* body = "{\"offline\":true}";
        char hdr[512];
        int hlen = std::snprintf(
            hdr,
            sizeof(hdr),
            "HTTP/1.1 503 Offline\r\n"
            "Content-Type: application/json\r\n"
            "Access-Control-Allow-Origin: *\r\n"
            "Content-Length: %zu\r\n"
            "Connection: close\r\n\r\n",
            std::strlen(body));
        send_all(client, hdr, static_cast<size_t>(hlen));
        if (!is_head) send_all(client, body, std::strlen(body));
        closesocket(client);
        return 0;
    }

    const char* lookup = raw_target;
    if (std::strcmp(lookup, "/") == 0 || lookup[0] == '\0') {
        lookup = "/index.html";
    }

    const EmbeddedAsset* asset = find_asset(lookup);
    if (!asset && !has_file_extension(lookup)) {
        asset = find_asset("/index.html");
    }

    if (!asset) {
        const char* not_found =
            "HTTP/1.1 404 Not Found\r\nContent-Length: 9\r\nConnection: close\r\n\r\nNot Found";
        send_all(client, not_found, std::strlen(not_found));
        closesocket(client);
        return 0;
    }

    char hdr[512];
    int hlen = std::snprintf(
        hdr,
        sizeof(hdr),
        "HTTP/1.1 200 OK\r\n"
        "Content-Type: %s\r\n"
        "Content-Length: %zu\r\n"
        "Access-Control-Allow-Origin: *\r\n"
        "Cache-Control: no-cache\r\n"
        "Connection: close\r\n\r\n",
        asset->mime,
        asset->size);
    send_all(client, hdr, static_cast<size_t>(hlen));
    if (!is_head && asset->size > 0) {
        send_all(client, reinterpret_cast<const char*>(asset->data), asset->size);
    }

    closesocket(client);
    return 0;
}

static DWORD WINAPI server_thread_proc(LPVOID) {
    while (g_serverRunning.load()) {
        SOCKET client = accept(g_listenSock, nullptr, nullptr);
        if (client == INVALID_SOCKET) {
            break;
        }
        HANDLE hThread = CreateThread(
            nullptr,
            0,
            handle_client,
            reinterpret_cast<LPVOID>(static_cast<ULONG_PTR>(client)),
            0,
            nullptr);
        if (hThread) {
            CloseHandle(hThread);
        } else {
            closesocket(client);
        }
    }
    return 0;
}

// ============================================================================
// Windows Theme, Directory Helpers & Embedded WebView2Loader.dll Extraction
// ============================================================================

static bool detect_windows_dark_theme() {
    HKEY hKey = nullptr;
    DWORD value = 1;
    DWORD size = sizeof(value);
    if (RegOpenKeyExW(
            HKEY_CURRENT_USER,
            L"Software\\Microsoft\\Windows\\CurrentVersion\\Themes\\Personalize",
            0,
            KEY_READ,
            &hKey) == ERROR_SUCCESS) {
        RegQueryValueExW(hKey, L"AppsUseLightTheme", nullptr, nullptr,
                         reinterpret_cast<LPBYTE>(&value), &size);
        RegCloseKey(hKey);
    }
    return value == 0;
}

static void apply_dwm_titlebar_theme(HWND hwnd, bool dark) {
    BOOL useDark = dark ? TRUE : FALSE;
    if (FAILED(DwmSetWindowAttribute(hwnd, DWMWA_USE_IMMERSIVE_DARK_MODE, &useDark, sizeof(useDark)))) {
        // Fallback attribute ID for older Windows 10 builds (1903/1909)
        const DWORD kDarkModeLegacyAttr = 19;
        DwmSetWindowAttribute(hwnd, kDarkModeLegacyAttr, &useDark, sizeof(useDark));
    }
}

static std::wstring get_app_data_root() {
    wchar_t path[MAX_PATH] = {0};
    if (SUCCEEDED(SHGetFolderPathW(nullptr, CSIDL_LOCAL_APPDATA, nullptr, 0, path)) && path[0]) {
        std::wstring dir = std::wstring(path) + L"\\QueryCraft";
        CreateDirectoryW(dir.c_str(), nullptr);
        return dir;
    }
    wchar_t temp[MAX_PATH] = {0};
    GetTempPathW(MAX_PATH, temp);
    std::wstring dir = std::wstring(temp) + L"QueryCraft";
    CreateDirectoryW(dir.c_str(), nullptr);
    return dir;
}

static HMODULE load_embedded_webview2_loader(HINSTANCE hInstance) {
    // 1. Check side-by-side directory first (e.g. if installed with DLL)
    wchar_t exePath[MAX_PATH] = {0};
    if (GetModuleFileNameW(nullptr, exePath, MAX_PATH) > 0) {
        PathRemoveFileSpecW(exePath);
        std::wstring sideBySide = std::wstring(exePath) + L"\\WebView2Loader.dll";
        if (GetFileAttributesW(sideBySide.c_str()) != INVALID_FILE_ATTRIBUTES) {
            HMODULE mod = LoadLibraryW(sideBySide.c_str());
            if (mod) return mod;
        }
    }

    // 2. Extract embedded WebView2Loader.dll from RCDATA resource into %LOCALAPPDATA%\QueryCraft\runtime
    HRSRC hRes = FindResourceW(hInstance, MAKEINTRESOURCEW(IDR_WEBVIEW2_LOADER), RT_RCDATA);
    if (!hRes) return nullptr;
    HGLOBAL hMem = LoadResource(hInstance, hRes);
    if (!hMem) return nullptr;
    DWORD resSize = SizeofResource(hInstance, hRes);
    const void* resData = LockResource(hMem);
    if (!resData || resSize == 0) return nullptr;

    std::wstring runtimeDir = get_app_data_root() + L"\\runtime";
    CreateDirectoryW(runtimeDir.c_str(), nullptr);
    std::wstring dllPath = runtimeDir + L"\\WebView2Loader_1_0_2903.dll";

    // Write only if absent or size differs
    WIN32_FILE_ATTRIBUTE_DATA attrData;
    bool needsWrite = true;
    if (GetFileAttributesExW(dllPath.c_str(), GetFileExInfoStandard, &attrData)) {
        if (attrData.nFileSizeLow == resSize && attrData.nFileSizeHigh == 0) {
            needsWrite = false;
        }
    }

    if (needsWrite) {
        HANDLE hFile = CreateFileW(
            dllPath.c_str(),
            GENERIC_WRITE,
            0,
            nullptr,
            CREATE_ALWAYS,
            FILE_ATTRIBUTE_NORMAL,
            nullptr);
        if (hFile != INVALID_HANDLE_VALUE) {
            DWORD written = 0;
            WriteFile(hFile, resData, resSize, &written, nullptr);
            CloseHandle(hFile);
        }
    }

    return LoadLibraryW(dllPath.c_str());
}

static void resize_webview_to_client(HWND hwnd) {
    if (!g_webviewController) return;
    RECT bounds = {0, 0, 0, 0};
    GetClientRect(hwnd, &bounds);
    g_webviewController->put_Bounds(bounds);
}

// ============================================================================
// Minimal COM Handlers for Embedded WebView2 (Zero WRL/ATL Dependency)
// ============================================================================

class NewWindowRequestedHandler final : public ICoreWebView2NewWindowRequestedEventHandler {
    std::atomic<ULONG> refCount_{1};

public:
    HRESULT STDMETHODCALLTYPE QueryInterface(REFIID riid, void** ppv) override {
        if (!ppv) return E_POINTER;
        if (riid == IID_IUnknown || riid == IID_ICoreWebView2NewWindowRequestedEventHandler) {
            *ppv = static_cast<ICoreWebView2NewWindowRequestedEventHandler*>(this);
            AddRef();
            return S_OK;
        }
        *ppv = nullptr;
        return E_NOINTERFACE;
    }
    ULONG STDMETHODCALLTYPE AddRef() override { return ++refCount_; }
    ULONG STDMETHODCALLTYPE Release() override {
        ULONG c = --refCount_;
        if (c == 0) delete this;
        return c;
    }

    HRESULT STDMETHODCALLTYPE Invoke(
        ICoreWebView2*,
        ICoreWebView2NewWindowRequestedEventArgs* args) override {
        if (!args) return S_OK;
        LPWSTR uri = nullptr;
        if (SUCCEEDED(args->get_Uri(&uri)) && uri) {
            // Keep local app links inside our native window; only open external http(s) links externally
            if (wcsncmp(uri, L"http://127.0.0.1:", 17) == 0) {
                args->put_Handled(TRUE);
                if (g_webview) {
                    g_webview->Navigate(uri);
                }
            } else if (wcsncmp(uri, L"https://", 8) == 0 || wcsncmp(uri, L"http://", 7) == 0) {
                args->put_Handled(TRUE);
                ShellExecuteW(nullptr, L"open", uri, nullptr, nullptr, SW_SHOWNORMAL);
            }
            CoTaskMemFree(uri);
        }
        return S_OK;
    }
};

class ControllerCompletedHandler final
    : public ICoreWebView2CreateCoreWebView2ControllerCompletedHandler {
    std::atomic<ULONG> refCount_{1};
    HWND hwnd_;
    std::wstring startUrl_;

public:
    ControllerCompletedHandler(HWND hwnd, std::wstring startUrl)
        : hwnd_(hwnd), startUrl_(std::move(startUrl)) {}

    HRESULT STDMETHODCALLTYPE QueryInterface(REFIID riid, void** ppv) override {
        if (!ppv) return E_POINTER;
        if (riid == IID_IUnknown ||
            riid == IID_ICoreWebView2CreateCoreWebView2ControllerCompletedHandler) {
            *ppv = static_cast<ICoreWebView2CreateCoreWebView2ControllerCompletedHandler*>(this);
            AddRef();
            return S_OK;
        }
        *ppv = nullptr;
        return E_NOINTERFACE;
    }
    ULONG STDMETHODCALLTYPE AddRef() override { return ++refCount_; }
    ULONG STDMETHODCALLTYPE Release() override {
        ULONG c = --refCount_;
        if (c == 0) delete this;
        return c;
    }

    HRESULT STDMETHODCALLTYPE Invoke(HRESULT result, ICoreWebView2Controller* controller) override {
        if (FAILED(result) || !controller) {
            MessageBoxW(
                hwnd_,
                L"QueryCraft could not initialize its native Windows WebView2 surface.",
                kWindowTitle,
                MB_ICONERROR | MB_OK);
            PostMessageW(hwnd_, WM_CLOSE, 0, 0);
            return result;
        }

        g_webviewController = controller;
        g_webviewController->AddRef();

        if (SUCCEEDED(g_webviewController->get_CoreWebView2(&g_webview)) && g_webview) {
            ICoreWebView2Settings* settings = nullptr;
            if (SUCCEEDED(g_webview->get_Settings(&settings)) && settings) {
                settings->put_IsStatusBarEnabled(FALSE);
                settings->put_AreDefaultContextMenusEnabled(TRUE);
                settings->put_IsZoomControlEnabled(TRUE);
                settings->put_AreDevToolsEnabled(FALSE);
                settings->put_IsBuiltInErrorPageEnabled(TRUE);
                settings->Release();
            }

            EventRegistrationToken token = {};
            auto* newWinHandler = new NewWindowRequestedHandler();
            g_webview->add_NewWindowRequested(newWinHandler, &token);
            newWinHandler->Release();

            resize_webview_to_client(hwnd_);
            g_webviewController->put_IsVisible(TRUE);
            g_webview->Navigate(startUrl_.c_str());
            g_webviewController->MoveFocus(COREWEBVIEW2_MOVE_FOCUS_REASON_PROGRAMMATIC);
        }

        return S_OK;
    }
};

class EnvironmentCompletedHandler final
    : public ICoreWebView2CreateCoreWebView2EnvironmentCompletedHandler {
    std::atomic<ULONG> refCount_{1};
    HWND hwnd_;
    std::wstring startUrl_;

public:
    EnvironmentCompletedHandler(HWND hwnd, std::wstring startUrl)
        : hwnd_(hwnd), startUrl_(std::move(startUrl)) {}

    HRESULT STDMETHODCALLTYPE QueryInterface(REFIID riid, void** ppv) override {
        if (!ppv) return E_POINTER;
        if (riid == IID_IUnknown ||
            riid == IID_ICoreWebView2CreateCoreWebView2EnvironmentCompletedHandler) {
            *ppv = static_cast<ICoreWebView2CreateCoreWebView2EnvironmentCompletedHandler*>(this);
            AddRef();
            return S_OK;
        }
        *ppv = nullptr;
        return E_NOINTERFACE;
    }
    ULONG STDMETHODCALLTYPE AddRef() override { return ++refCount_; }
    ULONG STDMETHODCALLTYPE Release() override {
        ULONG c = --refCount_;
        if (c == 0) delete this;
        return c;
    }

    HRESULT STDMETHODCALLTYPE Invoke(HRESULT result, ICoreWebView2Environment* env) override {
        if (FAILED(result) || !env) {
            int choice = MessageBoxW(
                hwnd_,
                L"Microsoft Edge WebView2 Runtime is required to run QueryCraft as a native Windows desktop window.\n\n"
                L"Would you like to open the official Microsoft WebView2 Runtime download page?",
                kWindowTitle,
                MB_ICONWARNING | MB_YESNO);
            if (choice == IDYES) {
                ShellExecuteW(
                    nullptr,
                    L"open",
                    L"https://go.microsoft.com/fwlink/p/?LinkId=2124703",
                    nullptr,
                    nullptr,
                    SW_SHOWNORMAL);
            }
            PostMessageW(hwnd_, WM_CLOSE, 0, 0);
            return result;
        }

        auto* ctrlHandler = new ControllerCompletedHandler(hwnd_, startUrl_);
        HRESULT hr = env->CreateCoreWebView2Controller(hwnd_, ctrlHandler);
        ctrlHandler->Release();
        return hr;
    }
};

// ============================================================================
// Native Win32 Main Window Procedure
// ============================================================================

static LRESULT CALLBACK main_wnd_proc(HWND hwnd, UINT msg, WPARAM wParam, LPARAM lParam) {
    switch (msg) {
        case WM_SIZE:
            resize_webview_to_client(hwnd);
            return 0;

        case WM_SETFOCUS:
            if (g_webviewController) {
                g_webviewController->MoveFocus(COREWEBVIEW2_MOVE_FOCUS_REASON_PROGRAMMATIC);
            }
            return 0;

        case WM_GETMINMAXINFO: {
            auto* mmi = reinterpret_cast<MINMAXINFO*>(lParam);
            if (mmi) {
                mmi->ptMinTrackSize.x = 920;
                mmi->ptMinTrackSize.y = 600;
            }
            return 0;
        }

        case WM_SETTINGCHANGE: {
            bool dark = detect_windows_dark_theme();
            if (dark != g_isDarkTheme) {
                g_isDarkTheme = dark;
                apply_dwm_titlebar_theme(hwnd, dark);
                InvalidateRect(hwnd, nullptr, TRUE);
            }
            return 0;
        }

        case WM_ERASEBKGND: {
            HDC hdc = reinterpret_cast<HDC>(wParam);
            RECT rc;
            GetClientRect(hwnd, &rc);
            HBRUSH br = CreateSolidBrush(g_isDarkTheme ? RGB(2, 6, 23) : RGB(248, 250, 252));
            FillRect(hdc, &rc, br);
            DeleteObject(br);
            return 1;
        }

        case WM_CLOSE:
            DestroyWindow(hwnd);
            return 0;

        case WM_DESTROY:
            if (g_webview) {
                g_webview->Release();
                g_webview = nullptr;
            }
            if (g_webviewController) {
                g_webviewController->Close();
                g_webviewController->Release();
                g_webviewController = nullptr;
            }
            PostQuitMessage(0);
            return 0;

        default:
            return DefWindowProcW(hwnd, msg, wParam, lParam);
    }
}

// ============================================================================
// Entry Point (Native Win32 Desktop Host — Zero Browser / Zero Edge Launch)
// ============================================================================

int WINAPI wWinMain(HINSTANCE hInstance, HINSTANCE, PWSTR, int nCmdShow) {
    // Pin as a standalone native desktop app in the Windows taskbar (never grouped with Edge)
    SetCurrentProcessExplicitAppUserModelID(kAppUserModelId);

    // Single-instance check: focus existing native window if already open
    HANDLE hMutex = CreateMutexW(nullptr, TRUE, kSingleInstanceMutex);
    if (hMutex && GetLastError() == ERROR_ALREADY_EXISTS) {
        HWND existing = FindWindowW(kWindowClassName, nullptr);
        if (existing) {
            if (IsIconic(existing)) ShowWindow(existing, SW_RESTORE);
            SetForegroundWindow(existing);
        }
        CloseHandle(hMutex);
        return 0;
    }

    HRESULT comHr = CoInitializeEx(nullptr, COINIT_APARTMENTTHREADED);
    if (FAILED(comHr)) {
        if (hMutex) CloseHandle(hMutex);
        return 1;
    }

    WSADATA wsa;
    if (WSAStartup(MAKEWORD(2, 2), &wsa) != 0) {
        MessageBoxW(nullptr, L"Failed to initialize Windows networking.", kWindowTitle, MB_ICONERROR);
        CoUninitialize();
        if (hMutex) CloseHandle(hMutex);
        return 1;
    }

    g_listenSock = socket(AF_INET, SOCK_STREAM, IPPROTO_TCP);
    if (g_listenSock == INVALID_SOCKET) {
        WSACleanup();
        CoUninitialize();
        if (hMutex) CloseHandle(hMutex);
        return 1;
    }

    bool bound = false;
    sockaddr_in addr = {};
    addr.sin_family = AF_INET;
    addr.sin_addr.s_addr = htonl(INADDR_LOOPBACK);

    for (unsigned short p = PREFERRED_PORT_START; p <= PREFERRED_PORT_END; ++p) {
        addr.sin_port = htons(p);
        if (bind(g_listenSock, reinterpret_cast<sockaddr*>(&addr), sizeof(addr)) == 0) {
            bound = true;
            break;
        }
    }
    if (!bound) {
        addr.sin_port = 0;
        if (bind(g_listenSock, reinterpret_cast<sockaddr*>(&addr), sizeof(addr)) == 0) {
            bound = true;
        }
    }

    if (!bound || listen(g_listenSock, SOMAXCONN) != 0) {
        closesocket(g_listenSock);
        WSACleanup();
        CoUninitialize();
        if (hMutex) CloseHandle(hMutex);
        MessageBoxW(nullptr, L"Unable to start QueryCraft offline runtime.", kWindowTitle, MB_ICONERROR);
        return 1;
    }

    int namelen = sizeof(addr);
    getsockname(g_listenSock, reinterpret_cast<sockaddr*>(&addr), &namelen);
    g_port = ntohs(addr.sin_port);

    HANDLE serverThread = CreateThread(nullptr, 0, server_thread_proc, nullptr, 0, nullptr);

    g_isDarkTheme = detect_windows_dark_theme();

    WNDCLASSEXW wc = {};
    wc.cbSize = sizeof(WNDCLASSEXW);
    wc.style = CS_HREDRAW | CS_VREDRAW;
    wc.lpfnWndProc = main_wnd_proc;
    wc.hInstance = hInstance;
    wc.hCursor = LoadCursorW(nullptr, IDC_ARROW);
    wc.hIcon = LoadIconW(hInstance, MAKEINTRESOURCEW(IDI_APPICON));
    wc.hIconSm = static_cast<HICON>(LoadImageW(
        hInstance, MAKEINTRESOURCEW(IDI_APPICON), IMAGE_ICON, 16, 16, LR_DEFAULTCOLOR));
    wc.lpszClassName = kWindowClassName;
    RegisterClassExW(&wc);

    // Center window nicely within the primary monitor work area
    RECT workArea = {0, 0, 1440, 900};
    SystemParametersInfoW(SPI_GETWORKAREA, 0, &workArea, 0);
    int areaW = workArea.right - workArea.left;
    int areaH = workArea.bottom - workArea.top;
    int winW = (areaW > 1400) ? 1360 : (areaW - 48);
    int winH = (areaH > 900) ? 860 : (areaH - 48);
    if (winW < 960) winW = areaW;
    if (winH < 640) winH = areaH;
    int posX = workArea.left + (areaW - winW) / 2;
    int posY = workArea.top + (areaH - winH) / 2;

    g_mainHwnd = CreateWindowExW(
        0,
        kWindowClassName,
        kWindowTitle,
        WS_OVERLAPPEDWINDOW,
        posX,
        posY,
        winW,
        winH,
        nullptr,
        nullptr,
        hInstance,
        nullptr);

    if (!g_mainHwnd) {
        g_serverRunning.store(false);
        closesocket(g_listenSock);
        if (serverThread) {
            WaitForSingleObject(serverThread, 1000);
            CloseHandle(serverThread);
        }
        WSACleanup();
        CoUninitialize();
        if (hMutex) CloseHandle(hMutex);
        return 1;
    }

    apply_dwm_titlebar_theme(g_mainHwnd, g_isDarkTheme);
    ShowWindow(g_mainHwnd, nCmdShow ? nCmdShow : SW_SHOWNORMAL);
    UpdateWindow(g_mainHwnd);

    // Load embedded WebView2Loader.dll and host WebView2 directly inside our native Win32 window
    g_webview2LoaderMod = load_embedded_webview2_loader(hInstance);
    auto createEnvFn = g_webview2LoaderMod
                           ? reinterpret_cast<CreateCoreWebView2EnvWithOptionsFn>(GetProcAddress(
                                 g_webview2LoaderMod, "CreateCoreWebView2EnvironmentWithOptions"))
                           : nullptr;

    if (!createEnvFn) {
        MessageBoxW(
            g_mainHwnd,
            L"Could not load the embedded WebView2Loader runtime component.",
            kWindowTitle,
            MB_ICONERROR | MB_OK);
        DestroyWindow(g_mainHwnd);
    } else {
        std::wstring userDataDir = get_app_data_root() + L"\\WebView2Data";
        CreateDirectoryW(userDataDir.c_str(), nullptr);

        wchar_t urlBuf[128];
        swprintf(urlBuf, 128, L"http://127.0.0.1:%hu/", g_port);

        auto* envHandler = new EnvironmentCompletedHandler(g_mainHwnd, urlBuf);
        HRESULT hr = createEnvFn(nullptr, userDataDir.c_str(), nullptr, envHandler);
        envHandler->Release();

        if (FAILED(hr)) {
            int choice = MessageBoxW(
                g_mainHwnd,
                L"Microsoft Edge WebView2 Runtime is required to display QueryCraft inside its native desktop window.\n\n"
                L"Open Microsoft's official WebView2 Runtime installer page?",
                kWindowTitle,
                MB_ICONWARNING | MB_YESNO);
            if (choice == IDYES) {
                ShellExecuteW(
                    nullptr,
                    L"open",
                    L"https://go.microsoft.com/fwlink/p/?LinkId=2124703",
                    nullptr,
                    nullptr,
                    SW_SHOWNORMAL);
            }
            DestroyWindow(g_mainHwnd);
        }
    }

    MSG msg;
    while (GetMessageW(&msg, nullptr, 0, 0) > 0) {
        TranslateMessage(&msg);
        DispatchMessageW(&msg);
    }

    // Clean shutdown
    g_serverRunning.store(false);
    closesocket(g_listenSock);
    if (serverThread) {
        WaitForSingleObject(serverThread, 1500);
        CloseHandle(serverThread);
    }
    if (g_webview2LoaderMod) {
        FreeLibrary(g_webview2LoaderMod);
        g_webview2LoaderMod = nullptr;
    }
    WSACleanup();
    CoUninitialize();
    if (hMutex) CloseHandle(hMutex);
    return static_cast<int>(msg.wParam);
}
