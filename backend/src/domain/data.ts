// Los datos de una clase, sin sus métodos: lo que recibe el constructor
export type Data<T> = {
  [K in keyof T as T[K] extends (...args: never[]) => unknown ? never : K]: T[K];
};
