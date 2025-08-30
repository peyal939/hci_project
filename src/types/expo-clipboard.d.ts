declare module 'expo-clipboard' {
  /**
   * Write a string to the system clipboard.
   */
  export function setStringAsync(value: string): Promise<void>;

  /**
   * Read a string from the system clipboard.
   */
  export function getStringAsync(): Promise<string>;

  const Clipboard: {
    setStringAsync(value: string): Promise<void>;
    getStringAsync(): Promise<string>;
  };

  export default Clipboard;
}
