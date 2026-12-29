import type { Locale } from '../i18n/types';
import type { ExecutionStageSnapshot, PhysicalPlanNode, QueryAnalysisResult } from '../types';

export type PlanOperatorCategory =
  | 'scan'
  | 'join'
  | 'filter'
  | 'aggregate'
  | 'window'
  | 'project'
  | 'sort'
  | 'limit'
  | 'result';

export interface QueryPlanGraphNode {
  id: string;
  category: PlanOperatorCategory;
  operatorLabel: string;
  title: string;
  expression: string;
  explanation: string;
  efficiency: 'optimal' | 'moderate' | 'heavy';
  physicalDetail?: string;
  rowCount: number | null;
  deltaFromPrev: number | null;
  stage?: ExecutionStageSnapshot;
  children: QueryPlanGraphNode[];
}

interface ParsedJoinSpec {
  joinType: string;
  tableSpec: string;
  tableName: string;
  alias: string | null;
  onClause: string;
}

function flattenPhysicalNodes(nodes: PhysicalPlanNode[]): PhysicalPlanNode[] {
  const result: PhysicalPlanNode[] = [];
  const walk = (list: PhysicalPlanNode[]) => {
    for (const n of list) {
      result.push(n);
      if (n.children.length > 0) walk(n.children);
    }
  };
  walk(nodes);
  return result;
}

function extractTableAndAlias(tableExpr: string): { tableName: string; alias: string | null } {
  const cleaned = tableExpr.trim().replace(/^`|"|\[/g, '').replace(/`|"|\]$/g, '');
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { tableName: tableExpr.trim(), alias: null };
  if (parts.length >= 3 && parts[1].toUpperCase() === 'AS') {
    return { tableName: parts[0], alias: parts[2] };
  }
  if (parts.length >= 2 && !/^(ON|USING|WHERE|JOIN|INNER|LEFT|RIGHT|CROSS|GROUP|ORDER|LIMIT)$/i.test(parts[1])) {
    return { tableName: parts[0], alias: parts[1] };
  }
  return { tableName: parts[0], alias: null };
}

function splitJoinChain(joinExpression: string): ParsedJoinSpec[] {
  const joinRegex = /\b(LEFT\s+OUTER\s+JOIN|RIGHT\s+OUTER\s+JOIN|INNER\s+JOIN|LEFT\s+JOIN|RIGHT\s+JOIN|CROSS\s+JOIN|JOIN)\b/gi;
  const matches: { index: number; keyword: string; length: number }[] = [];
  let m: RegExpExecArray | null;

  // Track parentheses depth so subqueries inside joins aren't split incorrectly
  const depthAt = new Int32Array(joinExpression.length);
  let depth = 0;
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < joinExpression.length; i++) {
    const ch = joinExpression[i];
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (!inSingle && !inDouble) {
      if (ch === '(') depth++;
      else if (ch === ')') depth = Math.max(0, depth - 1);
    }
    depthAt[i] = depth;
  }

  while ((m = joinRegex.exec(joinExpression)) !== null) {
    if (depthAt[m.index] === 0) {
      matches.push({
        index: m.index,
        keyword: m[1].replace(/\s+/g, ' ').toUpperCase(),
        length: m[0].length,
      });
    }
  }

  if (matches.length === 0) return [];

  const specs: ParsedJoinSpec[] = [];
  for (let i = 0; i < matches.length; i++) {
    const cur = matches[i];
    const start = cur.index + cur.length;
    const end = i + 1 < matches.length ? matches[i + 1].index : joinExpression.length;
    const body = joinExpression.slice(start, end).trim();

    const onMatch = body.match(/\b(ON|USING)\b/i);
    let tableSpec = body;
    let onClause = '';
    if (onMatch && onMatch.index !== undefined) {
      tableSpec = body.slice(0, onMatch.index).trim();
      onClause = body.slice(onMatch.index).trim();
    }

    const { tableName, alias } = extractTableAndAlias(tableSpec);
    specs.push({
      joinType: cur.keyword,
      tableSpec,
      tableName,
      alias,
      onClause,
    });
  }

  return specs;
}

function matchPhysicalScanNode(
  flatPhysical: PhysicalPlanNode[],
  tableName: string,
  alias: string | null
): PhysicalPlanNode | undefined {
  const scanCandidates = flatPhysical.filter(
    (n) => n.operationType === 'SCAN' || n.operationType === 'SEARCH' || n.operationType === 'INDEX'
  );
  const tblLower = tableName.toLowerCase();
  const aliasLower = alias?.toLowerCase();

  return (
    scanCandidates.find((n) => {
      const d = n.detail.toLowerCase();
      if (aliasLower && new RegExp(`\\b(?:scan|search)\\s+${aliasLower}\\b`).test(d)) return true;
      if (new RegExp(`\\b(?:scan|search)\\s+${tblLower}\\b`).test(d)) return true;
      return d.includes(tblLower);
    }) ?? undefined
  );
}

function createScanNode(
  id: string,
  tableExpr: string,
  flatPhysical: PhysicalPlanNode[],
  stage?: ExecutionStageSnapshot,
  hasWhereClause?: boolean,
  locale: Locale = 'en'
): QueryPlanGraphNode {
  const isTr = locale === 'tr';
  const { tableName, alias } = extractTableAndAlias(tableExpr);
  const phys = matchPhysicalScanNode(flatPhysical, tableName, alias);
  const isIndexed = phys && (phys.operationType === 'SEARCH' || phys.operationType === 'INDEX');

  const efficiency: QueryPlanGraphNode['efficiency'] = phys
    ? phys.efficiency === 'heavy' && !hasWhereClause
      ? 'moderate'
      : phys.efficiency
    : 'moderate';

  return {
    id,
    category: 'scan',
    operatorLabel: isIndexed
      ? isTr
        ? 'İNDEKS TARAMASI'
        : 'INDEX SCAN'
      : isTr
      ? 'TABLO TARAMASI'
      : 'TABLE SCAN',
    title: alias ? `${tableName} (${alias})` : tableName,
    expression: `SCAN ${tableExpr}`,
    explanation:
      phys?.explanation ||
      stage?.explanation ||
      (isTr
        ? `Üst ilişkisel operatörleri beslemek için ${tableName} tablosundan satırları okur.`
        : `Reads rows from ${tableName} to feed upstream relational operators.`),
    efficiency,
    physicalDetail: phys?.detail,
    rowCount: stage?.rowCount ?? null,
    deltaFromPrev: stage?.deltaFromPrev ?? null,
    stage,
    children: [],
  };
}

function mapPhysicalOnlyTree(
  node: PhysicalPlanNode,
  idxPrefix: string,
  locale: Locale = 'en'
): QueryPlanGraphNode {
  const isTr = locale === 'tr';
  let category: PlanOperatorCategory = 'scan';
  let operatorLabel: string = node.operationType;
  if (node.operationType === 'SORT') {
    category = 'sort';
    operatorLabel = isTr ? 'GEÇİCİ SIRALAMA' : 'TEMP SORT';
  } else if (node.operationType === 'MATERIALIZE') {
    category = 'aggregate';
    operatorLabel = isTr ? 'MATERYALİZE ET' : 'MATERIALIZE';
  } else if (node.operationType === 'COMPOUND') {
    category = 'join';
    operatorLabel = isTr ? 'UNION / BİLEŞİK' : 'UNION / COMPOUND';
  } else if (node.operationType === 'SEARCH' || node.operationType === 'INDEX') {
    category = 'scan';
    operatorLabel = isTr ? 'İNDEKS ARAMASI' : 'INDEX SEEK';
  } else if (node.operationType === 'SCAN') {
    category = 'scan';
    operatorLabel = isTr ? 'TABLO TARAMASI' : 'TABLE SCAN';
  }

  return {
    id: `${idxPrefix}_${node.id}`,
    category,
    operatorLabel,
    title: node.detail.slice(0, 42),
    expression: node.detail,
    explanation: node.explanation,
    efficiency: node.efficiency,
    physicalDetail: node.detail,
    rowCount: null,
    deltaFromPrev: null,
    children: node.children.map((c, i) => mapPhysicalOnlyTree(c, `${idxPrefix}_${i}`, locale)),
  };
}

export function buildQueryPlanGraph(
  analysis: QueryAnalysisResult | null,
  locale: Locale = 'en'
): QueryPlanGraphNode | null {
  if (!analysis) return null;
  const isTr = locale === 'tr';
  const { stages, physicalPlan } = analysis;

  if (stages.length === 0 && physicalPlan.length === 0) {
    return null;
  }

  const flatPhysical = flattenPhysicalNodes(physicalPlan);
  const findStage = (clause: ExecutionStageSnapshot['clause']) =>
    stages.find((s) => s.clause === clause);

  const fromStage = findStage('FROM');
  const joinStage = findStage('JOIN');
  const whereStage = findStage('WHERE');
  const groupStage = findStage('GROUP BY');
  const havingStage = findStage('HAVING');
  const windowStage = findStage('WINDOW');
  const selectStage = findStage('SELECT');
  const orderStage = findStage('ORDER BY');
  const limitStage = findStage('LIMIT');

  // Fallback when query has no parsed FROM stage (e.g. UNION or pragma/CTE summary)
  if (!fromStage) {
    if (physicalPlan.length > 0) {
      const physicalChildren = physicalPlan.map((n, i) => mapPhysicalOnlyTree(n, `phys_${i}`, locale));
      if (selectStage) {
        return {
          id: 'graph_root_select',
          category: 'project',
          operatorLabel: isTr ? 'PROJEKSİYON' : 'PROJECT',
          title: selectStage.title,
          expression: selectStage.expression,
          explanation: selectStage.explanation,
          efficiency: 'optimal',
          rowCount: selectStage.rowCount,
          deltaFromPrev: selectStage.deltaFromPrev,
          stage: selectStage,
          children: physicalChildren,
        };
      }
      return physicalChildren.length === 1
        ? physicalChildren[0]
        : {
            id: 'graph_root_compound',
            category: 'result',
            operatorLabel: isTr ? 'YÜRÜTME PLANI' : 'EXECUTION PLAN',
            title: isTr ? 'Sorgu Planı Kökü' : 'Query Plan Root',
            expression: isTr ? 'Bileşik Yürütme Akışı' : 'Compound Execution Stream',
            explanation: isTr
              ? 'SQLite EXPLAIN QUERY PLAN çıktısındaki fiziksel yürütme dallarını birleştirir.'
              : 'Combines physical execution branches from SQLite EXPLAIN QUERY PLAN.',
            efficiency: 'moderate',
            rowCount: null,
            deltaFromPrev: null,
            children: physicalChildren,
          };
    }

    if (selectStage) {
      return {
        id: 'graph_single_select',
        category: 'project',
        operatorLabel: isTr ? 'PROJEKSİYON' : 'PROJECT',
        title: selectStage.title,
        expression: selectStage.expression,
        explanation: selectStage.explanation,
        efficiency: 'optimal',
        rowCount: selectStage.rowCount,
        deltaFromPrev: selectStage.deltaFromPrev,
        stage: selectStage,
        children: [],
      };
    }

    return null;
  }

  // 1. Build base table Scan leaf
  const baseTableExpr = fromStage.expression.replace(/^\s*FROM\s+/i, '').trim();
  let currentNode: QueryPlanGraphNode = createScanNode(
    'node_scan_base',
    baseTableExpr,
    flatPhysical,
    fromStage,
    Boolean(whereStage),
    locale
  );

  // 2. Build left-deep Join tree if JOINs exist
  if (joinStage) {
    const joins = splitJoinChain(joinStage.expression);
    if (joins.length > 0) {
      joins.forEach((j, idx) => {
        const rightScan = createScanNode(
          `node_scan_join_${idx}`,
          j.tableSpec,
          flatPhysical,
          undefined,
          Boolean(whereStage),
          locale
        );
        const isFinalJoin = idx === joins.length - 1;
        currentNode = {
          id: `node_join_${idx}`,
          category: 'join',
          operatorLabel: j.joinType,
          title: j.alias
            ? isTr
              ? `Birleştir: ${j.tableName} (${j.alias})`
              : `Join ${j.tableName} (${j.alias})`
            : isTr
            ? `Birleştir: ${j.tableName}`
            : `Join ${j.tableName}`,
          expression: `${j.joinType} ${j.tableSpec}${j.onClause ? ` ${j.onClause}` : ''}`,
          explanation:
            isFinalJoin
              ? joinStage.explanation
              : isTr
              ? `Gelen satırları ${j.onClause || 'birleştirme koşulu'} kullanarak ${j.tableName} ile birleştirir.`
              : `Combines incoming rows with ${j.tableName} using ${j.onClause || 'join predicate'}.`,
          efficiency: rightScan.efficiency === 'optimal' ? 'optimal' : 'moderate',
          physicalDetail: rightScan.physicalDetail,
          rowCount: isFinalJoin ? joinStage.rowCount : null,
          deltaFromPrev: isFinalJoin ? joinStage.deltaFromPrev : null,
          stage: isFinalJoin ? joinStage : undefined,
          children: [currentNode, rightScan],
        };
      });
    } else {
      currentNode = {
        id: 'node_join_0',
        category: 'join',
        operatorLabel: 'JOIN',
        title: joinStage.title,
        expression: joinStage.expression,
        explanation: joinStage.explanation,
        efficiency: 'moderate',
        rowCount: joinStage.rowCount,
        deltaFromPrev: joinStage.deltaFromPrev,
        stage: joinStage,
        children: [currentNode],
      };
    }
  }

  // 3. Wrap Filter (WHERE)
  if (whereStage) {
    const hasIndexSeek = flatPhysical.some(
      (n) => n.operationType === 'SEARCH' || n.operationType === 'INDEX'
    );
    const hasFullScan = flatPhysical.some((n) => n.operationType === 'SCAN');
    currentNode = {
      id: 'node_filter_where',
      category: 'filter',
      operatorLabel: isTr ? 'FİLTRE (WHERE)' : 'FILTER (WHERE)',
      title: isTr ? 'Satır Koşulu Filtresi' : 'Row Predicate Filter',
      expression: whereStage.expression,
      explanation: whereStage.explanation,
      efficiency: hasIndexSeek && !hasFullScan ? 'optimal' : hasFullScan ? 'heavy' : 'moderate',
      physicalDetail: hasFullScan
        ? isTr
          ? 'Tam tablo taraması sırasında satır satır değerlendirildi (indeks adayı).'
          : 'Evaluated row-by-row during full table scan (index candidate).'
        : hasIndexSeek
        ? isTr
          ? 'Koşul B-Tree indeks aramasıyla hızlandırıldı.'
          : 'Predicate accelerated via B-Tree index search.'
        : undefined,
      rowCount: whereStage.rowCount,
      deltaFromPrev: whereStage.deltaFromPrev,
      stage: whereStage,
      children: [currentNode],
    };
  }

  // 4. Aggregate (GROUP BY)
  if (groupStage) {
    const tempBtreeGroup = flatPhysical.find((n) => /GROUP BY/i.test(n.detail));
    currentNode = {
      id: 'node_aggregate_group',
      category: 'aggregate',
      operatorLabel: isTr ? 'KÜMELEME (GROUP BY)' : 'AGGREGATE',
      title: isTr ? 'Grupla ve Özetle' : 'Group & Summarize',
      expression: groupStage.expression,
      explanation: groupStage.explanation,
      efficiency: tempBtreeGroup ? 'moderate' : 'optimal',
      physicalDetail: tempBtreeGroup?.detail,
      rowCount: groupStage.rowCount,
      deltaFromPrev: groupStage.deltaFromPrev,
      stage: groupStage,
      children: [currentNode],
    };
  }

  // 5. Post-Aggregate Filter (HAVING)
  if (havingStage) {
    currentNode = {
      id: 'node_filter_having',
      category: 'filter',
      operatorLabel: isTr ? 'FİLTRE (HAVING)' : 'FILTER (HAVING)',
      title: isTr ? 'Grup Sepeti Filtresi' : 'Group Bucket Filter',
      expression: havingStage.expression,
      explanation: havingStage.explanation,
      efficiency: 'moderate',
      rowCount: havingStage.rowCount,
      deltaFromPrev: havingStage.deltaFromPrev,
      stage: havingStage,
      children: [currentNode],
    };
  }

  // 6. Window Framing
  if (windowStage) {
    currentNode = {
      id: 'node_window',
      category: 'window',
      operatorLabel: isTr ? 'PENCERE (WINDOW)' : 'WINDOW',
      title: isTr ? 'Pencere Bölüm Çerçevesi' : 'Window Partition Frame',
      expression: windowStage.expression,
      explanation: windowStage.explanation,
      efficiency: 'moderate',
      rowCount: windowStage.rowCount,
      deltaFromPrev: windowStage.deltaFromPrev,
      stage: windowStage,
      children: [currentNode],
    };
  }

  // 7. Projection (SELECT)
  if (selectStage) {
    currentNode = {
      id: 'node_project_select',
      category: 'project',
      operatorLabel: isTr ? 'PROJEKSİYON (SELECT)' : 'PROJECT (SELECT)',
      title: isTr ? 'Sütun Seçimi' : 'Column Projection',
      expression: selectStage.expression,
      explanation: selectStage.explanation,
      efficiency: 'optimal',
      rowCount: selectStage.rowCount,
      deltaFromPrev: selectStage.deltaFromPrev,
      stage: selectStage,
      children: [currentNode],
    };
  }

  // 8. Sort (ORDER BY)
  if (orderStage) {
    const tempSort = flatPhysical.find((n) => n.operationType === 'SORT');
    currentNode = {
      id: 'node_sort_order',
      category: 'sort',
      operatorLabel: isTr ? 'SIRALA (ORDER BY)' : 'SORT (ORDER BY)',
      title: tempSort
        ? isTr
          ? 'Geçici B-Tree Sıralaması'
          : 'Temp B-Tree Sort'
        : isTr
        ? 'Sıralı Akış'
        : 'Ordered Stream',
      expression: orderStage.expression,
      explanation: orderStage.explanation,
      efficiency: tempSort ? 'moderate' : 'optimal',
      physicalDetail: tempSort?.detail,
      rowCount: orderStage.rowCount,
      deltaFromPrev: orderStage.deltaFromPrev,
      stage: orderStage,
      children: [currentNode],
    };
  }

  // 9. Limit (LIMIT)
  if (limitStage) {
    currentNode = {
      id: 'node_limit',
      category: 'limit',
      operatorLabel: 'LIMIT',
      title: isTr ? 'Sonuç Kırpma' : 'Result Truncation',
      expression: limitStage.expression,
      explanation: limitStage.explanation,
      efficiency: 'optimal',
      rowCount: limitStage.rowCount,
      deltaFromPrev: limitStage.deltaFromPrev,
      stage: limitStage,
      children: [currentNode],
    };
  }

  return currentNode;
}
