Unicode True

!include "MUI2.nsh"

!ifndef APP_EXE
  !error "APP_EXE must be defined"
!endif
!ifndef OUT_SETUP
  !error "OUT_SETUP must be defined"
!endif
!ifndef ICON_FILE
  !error "ICON_FILE must be defined"
!endif
!ifndef LICENSE_FILE
  !error "LICENSE_FILE must be defined"
!endif

!define APP_NAME "QueryCraft SQL Academy"
!define APP_PUBLISHER "QueryCraft"
!define APP_VERSION "2.1.0"
!define APP_EXE_NAME "querycraft-windows.exe"
!define UNINSTALL_KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\QueryCraft"

Name "${APP_NAME}"
OutFile "${OUT_SETUP}"
InstallDir "$LOCALAPPDATA\Programs\QueryCraft"
InstallDirRegKey HKCU "Software\QueryCraft" "InstallDir"
RequestExecutionLevel user
SetCompressor /SOLID lzma

!define MUI_ABORTWARNING
!define MUI_ICON "${ICON_FILE}"
!define MUI_UNICON "${ICON_FILE}"

; Welcome & Finish customization
!define MUI_WELCOMEPAGE_TITLE "QueryCraft SQL Academy Setup Wizard"
!define MUI_WELCOMEPAGE_TEXT "This wizard will install QueryCraft SQL Academy as a native standalone Windows desktop application (with embedded WebView2 window, Offline SQLite Engine, 10 Units / 36 Lessons, 150 Engineering SQL Tickets, 36 Challenges, Live SQL Linter & D3 Visualizer).$\r$\n$\r$\nClick Next to continue."

!define MUI_FINISHPAGE_RUN "$INSTDIR\${APP_EXE_NAME}"
!define MUI_FINISHPAGE_RUN_TEXT "Launch QueryCraft SQL Academy now"

; Installer pages
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_LICENSE "${LICENSE_FILE}"
!insertmacro MUI_PAGE_COMPONENTS
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH

; Uninstaller pages
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES

; Supported languages
!insertmacro MUI_LANGUAGE "English"
!insertmacro MUI_LANGUAGE "Turkish"

Function .onInit
  !insertmacro MUI_LANGDLL_DISPLAY
FunctionEnd

Section "QueryCraft SQL Academy (Core App)" SecCore
  SectionIn RO
  SetOutPath "$INSTDIR"

  File "/oname=${APP_EXE_NAME}" "${APP_EXE}"
  File "/oname=querycraft.ico" "${ICON_FILE}"

  WriteUninstaller "$INSTDIR\Uninstall.exe"

  WriteRegStr HKCU "Software\QueryCraft" "InstallDir" "$INSTDIR"
  WriteRegStr HKCU "${UNINSTALL_KEY}" "DisplayName" "${APP_NAME}"
  WriteRegStr HKCU "${UNINSTALL_KEY}" "DisplayVersion" "${APP_VERSION}"
  WriteRegStr HKCU "${UNINSTALL_KEY}" "Publisher" "${APP_PUBLISHER}"
  WriteRegStr HKCU "${UNINSTALL_KEY}" "DisplayIcon" "$INSTDIR\querycraft.ico"
  WriteRegStr HKCU "${UNINSTALL_KEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNINSTALL_KEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegDWORD HKCU "${UNINSTALL_KEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNINSTALL_KEY}" "NoRepair" 1
SectionEnd

Section "Start Menu Shortcuts" SecStartMenu
  CreateDirectory "$SMPROGRAMS\QueryCraft"
  CreateShortCut "$SMPROGRAMS\QueryCraft\QueryCraft SQL Academy.lnk" "$INSTDIR\${APP_EXE_NAME}" "" "$INSTDIR\querycraft.ico" 0
  CreateShortCut "$SMPROGRAMS\QueryCraft\Uninstall QueryCraft.lnk" "$INSTDIR\Uninstall.exe" "" "$INSTDIR\Uninstall.exe" 0
SectionEnd

Section "Desktop Shortcut" SecDesktop
  CreateShortCut "$DESKTOP\QueryCraft SQL Academy.lnk" "$INSTDIR\${APP_EXE_NAME}" "" "$INSTDIR\querycraft.ico" 0
SectionEnd

LangString DESC_SecCore ${LANG_ENGLISH} "Core offline QueryCraft SQL Academy application with bundled SQLite engine, 36 lessons, 150 engineering tickets, 36 challenges, live SQL linter, and cheat sheet."
LangString DESC_SecStartMenu ${LANG_ENGLISH} "Create Start Menu shortcuts for launching and uninstalling QueryCraft."
LangString DESC_SecDesktop ${LANG_ENGLISH} "Create a shortcut on your Desktop."

LangString DESC_SecCore ${LANG_TURKISH} "Dahili SQLite motoru, 36 ders, 150 mühendislik SQL ticketı, 36 görev, canlı SQL denetleyicisi ve hızlı başvuru (cheat sheet) ile ana çevrimdışı QueryCraft SQL Academy uygulaması."
LangString DESC_SecStartMenu ${LANG_TURKISH} "QueryCraft'ı başlatmak ve kaldırmak için Başlat Menüsü kısayolları oluşturur."
LangString DESC_SecDesktop ${LANG_TURKISH} "Masaüstünde uygulama kısayolu oluşturur."

!insertmacro MUI_FUNCTION_DESCRIPTION_BEGIN
  !insertmacro MUI_DESCRIPTION_TEXT ${SecCore} $(DESC_SecCore)
  !insertmacro MUI_DESCRIPTION_TEXT ${SecStartMenu} $(DESC_SecStartMenu)
  !insertmacro MUI_DESCRIPTION_TEXT ${SecDesktop} $(DESC_SecDesktop)
!insertmacro MUI_FUNCTION_DESCRIPTION_END

Section "Uninstall"
  Delete "$DESKTOP\QueryCraft SQL Academy.lnk"
  Delete "$SMPROGRAMS\QueryCraft\QueryCraft SQL Academy.lnk"
  Delete "$SMPROGRAMS\QueryCraft\Uninstall QueryCraft.lnk"
  RMDir "$SMPROGRAMS\QueryCraft"

  Delete "$INSTDIR\${APP_EXE_NAME}"
  Delete "$INSTDIR\querycraft.ico"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"

  DeleteRegKey HKCU "${UNINSTALL_KEY}"
  DeleteRegKey HKCU "Software\QueryCraft"
SectionEnd
