export interface MathSimData {
  id: string;
  name: string;
  category: string;
  description: string;
}

export const mathData: Record<string, MathSimData> = {
  grapher3d: {
    id: 'grapher3d',
    name: '3D Графики',
    category: 'Анализ',
    description: 'Визуализация математических функций в трехмерном пространстве. Поддержка явных z=f(x,y) и параметрических уравнений.'
  },
  fourier: {
    id: 'fourier',
    name: 'Ряды Фурье (Эпициклы)',
    category: 'Гармонический анализ',
    description: 'Нарисуйте любую фигуру, и математика разложит её на сумму вращающихся кругов (эпициклов). Настоящая магия тригонометрии!'
  }
};
