export type SortState = {
  array: number[];
  comparing: number[];
  swapping: number[];
  sorted: number[];
};

export function* bubbleSort(arr: number[]): Generator<SortState, void, unknown> {
  const n = arr.length;
  const array = [...arr];
  const sorted: number[] = [];

  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      yield { array: [...array], comparing: [j, j + 1], swapping: [], sorted: [...sorted] };
      
      if (array[j] > array[j + 1]) {
        yield { array: [...array], comparing: [], swapping: [j, j + 1], sorted: [...sorted] };
        const temp = array[j];
        array[j] = array[j + 1];
        array[j + 1] = temp;
        yield { array: [...array], comparing: [], swapping: [j, j + 1], sorted: [...sorted] };
      }
    }
    sorted.push(n - i - 1);
  }
  sorted.push(0);
  yield { array: [...array], comparing: [], swapping: [], sorted: [...sorted] };
}

export function* insertionSort(arr: number[]): Generator<SortState, void, unknown> {
  const n = arr.length;
  const array = [...arr];
  const sorted: number[] = [0];

  for (let i = 1; i < n; i++) {
    const key = array[i];
    let j = i - 1;

    yield { array: [...array], comparing: [i], swapping: [], sorted: [...sorted] };

    while (j >= 0 && array[j] > key) {
      yield { array: [...array], comparing: [j, j + 1], swapping: [], sorted: [...sorted] };
      yield { array: [...array], comparing: [], swapping: [j, j + 1], sorted: [...sorted] };
      array[j + 1] = array[j];
      j = j - 1;
      yield { array: [...array], comparing: [], swapping: [j + 1, j + 2], sorted: [...sorted] };
    }
    array[j + 1] = key;
    sorted.push(i);
    yield { array: [...array], comparing: [], swapping: [], sorted: [...sorted] };
  }
  yield { array: [...array], comparing: [], swapping: [], sorted: Array.from({length: n}, (_, i) => i) };
}

export function* selectionSort(arr: number[]): Generator<SortState, void, unknown> {
  const n = arr.length;
  const array = [...arr];
  const sorted: number[] = [];

  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < n; j++) {
      yield { array: [...array], comparing: [minIdx, j], swapping: [], sorted: [...sorted] };
      if (array[j] < array[minIdx]) {
        minIdx = j;
      }
    }
    if (minIdx !== i) {
      yield { array: [...array], comparing: [], swapping: [i, minIdx], sorted: [...sorted] };
      const temp = array[i];
      array[i] = array[minIdx];
      array[minIdx] = temp;
      yield { array: [...array], comparing: [], swapping: [i, minIdx], sorted: [...sorted] };
    }
    sorted.push(i);
  }
  sorted.push(n - 1);
  yield { array: [...array], comparing: [], swapping: [], sorted: [...sorted] };
}

export function* quickSort(arr: number[]): Generator<SortState, void, unknown> {
  const array = [...arr];
  const sorted: number[] = [];

  function* partition(low: number, high: number): Generator<SortState, number, unknown> {
    const pivot = array[high];
    let i = low - 1;
    for (let j = low; j < high; j++) {
      yield { array: [...array], comparing: [j, high], swapping: [], sorted: [...sorted] };
      if (array[j] < pivot) {
        i++;
        yield { array: [...array], comparing: [], swapping: [i, j], sorted: [...sorted] };
        const temp = array[i];
        array[i] = array[j];
        array[j] = temp;
        yield { array: [...array], comparing: [], swapping: [i, j], sorted: [...sorted] };
      }
    }
    yield { array: [...array], comparing: [], swapping: [i + 1, high], sorted: [...sorted] };
    const temp = array[i + 1];
    array[i + 1] = array[high];
    array[high] = temp;
    yield { array: [...array], comparing: [], swapping: [i + 1, high], sorted: [...sorted] };
    return i + 1;
  }

  function* qs(low: number, high: number): Generator<SortState, void, unknown> {
    if (low < high) {
      const pi = yield* partition(low, high);
      sorted.push(pi);
      yield { array: [...array], comparing: [], swapping: [], sorted: [...sorted] };
      yield* qs(low, pi - 1);
      yield* qs(pi + 1, high);
    } else if (low === high) {
      sorted.push(low);
      yield { array: [...array], comparing: [], swapping: [], sorted: [...sorted] };
    }
  }

  yield* qs(0, array.length - 1);
  yield { array: [...array], comparing: [], swapping: [], sorted: Array.from({length: array.length}, (_, i) => i) };
}

export function* mergeSort(arr: number[]): Generator<SortState, void, unknown> {
  const array = [...arr];
  const sorted: number[] = [];

  function* merge(left: number, mid: number, right: number): Generator<SortState, void, unknown> {
    const n1 = mid - left + 1;
    const n2 = right - mid;
    const L = new Array(n1);
    const R = new Array(n2);

    for (let i = 0; i < n1; i++) L[i] = array[left + i];
    for (let j = 0; j < n2; j++) R[j] = array[mid + 1 + j];

    let i = 0, j = 0, k = left;
    while (i < n1 && j < n2) {
      yield { array: [...array], comparing: [left + i, mid + 1 + j], swapping: [], sorted: [...sorted] };
      if (L[i] <= R[j]) {
        array[k] = L[i];
        i++;
      } else {
        array[k] = R[j];
        j++;
      }
      yield { array: [...array], comparing: [], swapping: [k], sorted: [...sorted] };
      k++;
    }

    while (i < n1) {
      array[k] = L[i];
      yield { array: [...array], comparing: [], swapping: [k], sorted: [...sorted] };
      i++;
      k++;
    }

    while (j < n2) {
      array[k] = R[j];
      yield { array: [...array], comparing: [], swapping: [k], sorted: [...sorted] };
      j++;
      k++;
    }
  }

  function* ms(left: number, right: number): Generator<SortState, void, unknown> {
    if (left >= right) return;
    const mid = left + Math.floor((right - left) / 2);
    yield* ms(left, mid);
    yield* ms(mid + 1, right);
    yield* merge(left, mid, right);
  }

  yield* ms(0, array.length - 1);
  yield { array: [...array], comparing: [], swapping: [], sorted: Array.from({length: array.length}, (_, i) => i) };
}
