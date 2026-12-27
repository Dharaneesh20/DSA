/**
 * Streaming filter that strips <think>...</think> blocks from local reasoning
 * models across arbitrary chunk boundaries so raw private chain-of-thought
 * tokens are never displayed or persisted.
 */
export class ThinkTagSanitizer {
  private buffer = '';
  private insideThink = false;
  public sawThinking = false;

  push(chunk: string): string {
    if (!chunk) return '';
    this.buffer += chunk;
    let visibleOut = '';

    while (this.buffer.length > 0) {
      if (this.insideThink) {
        const closeIdx = this.buffer.search(/<\/think>/i);
        if (closeIdx === -1) {
          // Keep tail in case </think> spans chunk boundary
          if (this.buffer.length > 10) {
            this.buffer = this.buffer.slice(-10);
          }
          break;
        }
        this.buffer = this.buffer.slice(closeIdx + '</think>'.length);
        this.insideThink = false;
      } else {
        const openIdx = this.buffer.search(/<think>/i);
        if (openIdx === -1) {
          // Keep partial "<think" prefix at the end of buffer
          const partialIdx = this.buffer.lastIndexOf('<');
          if (partialIdx !== -1 && this.buffer.length - partialIdx < '<think>'.length) {
            visibleOut += this.buffer.slice(0, partialIdx);
            this.buffer = this.buffer.slice(partialIdx);
          } else {
            visibleOut += this.buffer;
            this.buffer = '';
          }
          break;
        }

        visibleOut += this.buffer.slice(0, openIdx);
        this.buffer = this.buffer.slice(openIdx + '<think>'.length);
        this.insideThink = true;
        this.sawThinking = true;
      }
    }

    return visibleOut;
  }

  flush(): string {
    if (this.insideThink) {
      this.buffer = '';
      return '';
    }
    const rem = this.buffer;
    this.buffer = '';
    return rem;
  }
}
