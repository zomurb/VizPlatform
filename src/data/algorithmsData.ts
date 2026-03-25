export interface AlgorithmData {
  id: string;
  name: string;
  type: 'sorting' | 'pathfinding';
  description: string;
  timeComplexity: string;
  spaceComplexity: string;
  snippets: {
    cpp: string;
    python: string;
    javascript: string;
  };
}

export const algorithmsData: Record<string, AlgorithmData> = {
  bubble: {
    id: 'bubble',
    name: 'Сортировка пузырьком (Bubble Sort)',
    type: 'sorting',
    description: 'Простой алгоритм сортировки, который многократно проходит по списку, сравнивает соседние элементы и меняет их местами, если они находятся в неправильном порядке. Проход по списку повторяется до тех пор, пока список не будет отсортирован.',
    timeComplexity: 'O(n²)',
    spaceComplexity: 'O(1)',
    snippets: {
      cpp: `void bubbleSort(int arr[], int n) {
    for (int i = 0; i < n - 1; i++) {
        for (int j = 0; j < n - i - 1; j++) {
            if (arr[j] > arr[j + 1]) {
                // Меняем элементы местами
                int temp = arr[j];
                arr[j] = arr[j + 1];
                arr[j + 1] = temp;
            }
        }
    }
}`,
      python: `def bubble_sort(arr):
    n = len(arr)
    for i in range(n - 1):
        for j in range(n - i - 1):
            if arr[j] > arr[j + 1]:
                # Меняем элементы местами
                arr[j], arr[j + 1] = arr[j + 1], arr[j]`,
      javascript: `function bubbleSort(arr) {
    let n = arr.length;
    for (let i = 0; i < n - 1; i++) {
        for (let j = 0; j < n - i - 1; j++) {
            if (arr[j] > arr[j + 1]) {
                // Меняем элементы местами
                let temp = arr[j];
                arr[j] = arr[j + 1];
                arr[j + 1] = temp;
            }
        }
    }
    return arr;
}`
    }
  },
  insertion: {
    id: 'insertion',
    name: 'Сортировка вставками (Insertion Sort)',
    type: 'sorting',
    description: 'Алгоритм сортировки, в котором элементы входной последовательности просматриваются по одному, и каждый новый поступивший элемент размещается в подходящее место среди ранее упорядоченных элементов.',
    timeComplexity: 'O(n²)',
    spaceComplexity: 'O(1)',
    snippets: {
      cpp: `void insertionSort(int arr[], int n) {
    for (int i = 1; i < n; i++) {
        int key = arr[i];
        int j = i - 1;
        while (j >= 0 && arr[j] > key) {
            arr[j + 1] = arr[j];
            j = j - 1;
        }
        arr[j + 1] = key;
    }
}`,
      python: `def insertion_sort(arr):
    for i in range(1, len(arr)):
        key = arr[i]
        j = i - 1
        while j >= 0 and key < arr[j]:
            arr[j + 1] = arr[j]
            j -= 1
        arr[j + 1] = key`,
      javascript: `function insertionSort(arr) {
    for (let i = 1; i < arr.length; i++) {
        let key = arr[i];
        let j = i - 1;
        while (j >= 0 && arr[j] > key) {
            arr[j + 1] = arr[j];
            j = j - 1;
        }
        arr[j + 1] = key;
    }
    return arr;
}`
    }
  },
  selection: {
    id: 'selection',
    name: 'Сортировка выбором (Selection Sort)',
    type: 'sorting',
    description: 'Алгоритм сортировки, который находит наименьший элемент в неотсортированной части массива и меняет его местами с первым неотсортированным элементом.',
    timeComplexity: 'O(n²)',
    spaceComplexity: 'O(1)',
    snippets: {
      cpp: `void selectionSort(int arr[], int n) {
    for (int i = 0; i < n - 1; i++) {
        int min_idx = i;
        for (int j = i + 1; j < n; j++) {
            if (arr[j] < arr[min_idx]) {
                min_idx = j;
            }
        }
        int temp = arr[min_idx];
        arr[min_idx] = arr[i];
        arr[i] = temp;
    }
}`,
      python: `def selection_sort(arr):
    n = len(arr)
    for i in range(n - 1):
        min_idx = i
        for j in range(i + 1, n):
            if arr[j] < arr[min_idx]:
                min_idx = j
        arr[i], arr[min_idx] = arr[min_idx], arr[i]`,
      javascript: `function selectionSort(arr) {
    let n = arr.length;
    for (let i = 0; i < n - 1; i++) {
        let min_idx = i;
        for (let j = i + 1; j < n; j++) {
            if (arr[j] < arr[min_idx]) {
                min_idx = j;
            }
        }
        let temp = arr[min_idx];
        arr[min_idx] = arr[i];
        arr[i] = temp;
    }
    return arr;
}`
    }
  },
  quick: {
    id: 'quick',
    name: 'Быстрая сортировка (Quick Sort)',
    type: 'sorting',
    description: 'Один из самых быстрых известных универсальных алгоритмов сортировки массивов. Основан на принципе «разделяй и властвуй»: выбирается опорный элемент (pivot), массив разбивается на две части (меньше и больше опорного), затем алгоритм рекурсивно применяется к обеим частям.',
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(log n)',
    snippets: {
      cpp: `int partition(int arr[], int low, int high) {
    int pivot = arr[high];
    int i = (low - 1);
    for (int j = low; j <= high - 1; j++) {
        if (arr[j] < pivot) {
            i++;
            swap(arr[i], arr[j]);
        }
    }
    swap(arr[i + 1], arr[high]);
    return (i + 1);
}

void quickSort(int arr[], int low, int high) {
    if (low < high) {
        int pi = partition(arr, low, high);
        quickSort(arr, low, pi - 1);
        quickSort(arr, pi + 1, high);
    }
}`,
      python: `def partition(arr, low, high):
    pivot = arr[high]
    i = low - 1
    for j in range(low, high):
        if arr[j] < pivot:
            i += 1
            arr[i], arr[j] = arr[j], arr[i]
    arr[i + 1], arr[high] = arr[high], arr[i + 1]
    return i + 1

def quick_sort(arr, low, high):
    if low < high:
        pi = partition(arr, low, high)
        quick_sort(arr, low, pi - 1)
        quick_sort(arr, pi + 1, high)`,
      javascript: `function partition(arr, low, high) {
    let pivot = arr[high];
    let i = low - 1;
    for (let j = low; j < high; j++) {
        if (arr[j] < pivot) {
            i++;
            let temp = arr[i];
            arr[i] = arr[j];
            arr[j] = temp;
        }
    }
    let temp = arr[i + 1];
    arr[i + 1] = arr[high];
    arr[high] = temp;
    return i + 1;
}

function quickSort(arr, low, high) {
    if (low < high) {
        let pi = partition(arr, low, high);
        quickSort(arr, low, pi - 1);
        quickSort(arr, pi + 1, high);
    }
    return arr;
}`
    }
  },
  merge: {
    id: 'merge',
    name: 'Сортировка слиянием (Merge Sort)',
    type: 'sorting',
    description: 'Алгоритм сортировки, который упорядочивает списки путем их рекурсивного разделения пополам до тех пор, пока не останутся списки из одного элемента, а затем сливает их обратно в правильном порядке.',
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
    snippets: {
      cpp: `void merge(int arr[], int l, int m, int r) {
    int n1 = m - l + 1;
    int n2 = r - m;
    int L[n1], R[n2];
    for (int i = 0; i < n1; i++) L[i] = arr[l + i];
    for (int j = 0; j < n2; j++) R[j] = arr[m + 1 + j];
    int i = 0, j = 0, k = l;
    while (i < n1 && j < n2) {
        if (L[i] <= R[j]) {
            arr[k] = L[i];
            i++;
        } else {
            arr[k] = R[j];
            j++;
        }
        k++;
    }
    while (i < n1) { arr[k] = L[i]; i++; k++; }
    while (j < n2) { arr[k] = R[j]; j++; k++; }
}

void mergeSort(int arr[], int l, int r) {
    if (l >= r) return;
    int m = l + (r - l) / 2;
    mergeSort(arr, l, m);
    mergeSort(arr, m + 1, r);
    merge(arr, l, m, r);
}`,
      python: `def merge_sort(arr):
    if len(arr) > 1:
        mid = len(arr) // 2
        L = arr[:mid]
        R = arr[mid:]
        merge_sort(L)
        merge_sort(R)
        i = j = k = 0
        while i < len(L) and j < len(R):
            if L[i] <= R[j]:
                arr[k] = L[i]
                i += 1
            else:
                arr[k] = R[j]
                j += 1
            k += 1
        while i < len(L):
            arr[k] = L[i]
            i += 1
            k += 1
        while j < len(R):
            arr[k] = R[j]
            j += 1
            k += 1`,
      javascript: `function merge(arr, l, m, r) {
    let n1 = m - l + 1;
    let n2 = r - m;
    let L = new Array(n1);
    let R = new Array(n2);
    for (let i = 0; i < n1; i++) L[i] = arr[l + i];
    for (let j = 0; j < n2; j++) R[j] = arr[m + 1 + j];
    let i = 0, j = 0, k = l;
    while (i < n1 && j < n2) {
        if (L[i] <= R[j]) {
            arr[k] = L[i];
            i++;
        } else {
            arr[k] = R[j];
            j++;
        }
        k++;
    }
    while (i < n1) { arr[k] = L[i]; i++; k++; }
    while (j < n2) { arr[k] = R[j]; j++; k++; }
}

function mergeSort(arr, l, r) {
    if (l >= r) return;
    let m = l + Math.floor((r - l) / 2);
    mergeSort(arr, l, m);
    mergeSort(arr, m + 1, r);
    merge(arr, l, m, r);
    return arr;
}`
    }
  },
  dijkstra: {
    id: 'dijkstra',
    name: 'Алгоритм Дейкстры (Dijkstra)',
    type: 'pathfinding',
    description: 'Алгоритм на графах, находящий кратчайшие пути от одной из вершин графа до всех остальных. Работает только для графов без ребер отрицательного веса. Гарантированно находит кратчайший путь.',
    timeComplexity: 'O(V²)',
    spaceComplexity: 'O(V)',
    snippets: {
      cpp: `void dijkstra(int graph[V][V], int src) {
    int dist[V];
    bool sptSet[V];
    for (int i = 0; i < V; i++)
        dist[i] = INT_MAX, sptSet[i] = false;
    dist[src] = 0;
    for (int count = 0; count < V - 1; count++) {
        int u = minDistance(dist, sptSet);
        sptSet[u] = true;
        for (int v = 0; v < V; v++)
            if (!sptSet[v] && graph[u][v] && dist[u] != INT_MAX
                && dist[u] + graph[u][v] < dist[v])
                dist[v] = dist[u] + graph[u][v];
    }
}`,
      python: `def dijkstra(graph, start):
    distances = {node: float('infinity') for node in graph}
    distances[start] = 0
    unvisited = list(graph.keys())
    while unvisited:
        current = min(unvisited, key=lambda node: distances[node])
        unvisited.remove(current)
        for neighbor, weight in graph[current].items():
            new_dist = distances[current] + weight
            if new_dist < distances[neighbor]:
                distances[neighbor] = new_dist
    return distances`,
      javascript: `function dijkstra(graph, start) {
    const distances = {};
    const visited = new Set();
    let nodes = Object.keys(graph);
    for (let node of nodes) distances[node] = Infinity;
    distances[start] = 0;
    while (nodes.length) {
        nodes.sort((a, b) => distances[a] - distances[b]);
        let closestNode = nodes.shift();
        if (distances[closestNode] === Infinity) break;
        visited.add(closestNode);
        for (let neighbor in graph[closestNode]) {
            if (!visited.has(neighbor)) {
                let newDist = distances[closestNode] + graph[closestNode][neighbor];
                if (newDist < distances[neighbor]) {
                    distances[neighbor] = newDist;
                }
            }
        }
    }
    return distances;
}`
    }
  },
  astar: {
    id: 'astar',
    name: 'Алгоритм A* (A-Star)',
    type: 'pathfinding',
    description: 'Один из самых эффективных алгоритмов поиска пути. Использует эвристику (оценку расстояния до цели), чтобы направлять поиск, что делает его намного быстрее Дейкстры на практике. Гарантированно находит кратчайший путь.',
    timeComplexity: 'O(E)',
    spaceComplexity: 'O(V)',
    snippets: {
      cpp: `// Псевдокод A*
void aStarSearch(int grid[][COL], Pair src, Pair dest) {
    if (!isValid(src.first, src.second)) return;
    if (!isValid(dest.first, dest.second)) return;
    if (isDestination(src.first, src.second, dest)) return;
    
    bool closedList[ROW][COL];
    memset(closedList, false, sizeof(closedList));
    
    cell cellDetails[ROW][COL];
    // Инициализация...
    
    set<pPair> openList;
    openList.insert(make_pair(0.0, make_pair(i, j)));
    
    while (!openList.empty()) {
        pPair p = *openList.begin();
        openList.erase(openList.begin());
        // Обработка соседей и расчет f = g + h
    }
}`,
      python: `def a_star(start, goal, grid):
    open_set = {start}
    came_from = {}
    g_score = {start: 0}
    f_score = {start: heuristic(start, goal)}
    
    while open_set:
        current = min(open_set, key=lambda x: f_score.get(x, float('inf')))
        if current == goal:
            return reconstruct_path(came_from, current)
            
        open_set.remove(current)
        for neighbor in get_neighbors(current, grid):
            tentative_g = g_score[current] + 1
            if tentative_g < g_score.get(neighbor, float('inf')):
                came_from[neighbor] = current
                g_score[neighbor] = tentative_g
                f_score[neighbor] = tentative_g + heuristic(neighbor, goal)
                open_set.add(neighbor)
    return None`,
      javascript: `function aStar(start, goal, grid) {
    let openSet = [start];
    let cameFrom = new Map();
    let gScore = new Map();
    gScore.set(start, 0);
    let fScore = new Map();
    fScore.set(start, heuristic(start, goal));

    while (openSet.length > 0) {
        openSet.sort((a, b) => fScore.get(a) - fScore.get(b));
        let current = openSet.shift();

        if (current === goal) return reconstructPath(cameFrom, current);

        for (let neighbor of getNeighbors(current, grid)) {
            let tentativeG = gScore.get(current) + 1;
            if (tentativeG < (gScore.get(neighbor) || Infinity)) {
                cameFrom.set(neighbor, current);
                gScore.set(neighbor, tentativeG);
                fScore.set(neighbor, tentativeG + heuristic(neighbor, goal));
                if (!openSet.includes(neighbor)) openSet.push(neighbor);
            }
        }
    }
    return null;
}`
    }
  }
};
