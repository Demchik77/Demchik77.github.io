// PMTiles reads byte ranges. Small static files keep those reads efficient on static hosting.
class RegionArchive {
  constructor() {
    this.chunkSize = 256 * 1024;
    this.pending = new Map();
  }

  getKey() {
    return 'arkhangelsk-region-20261130';
  }

  chunk(index) {
    if (!this.pending.has(index)) {
      const request = fetch('assets/region/' + index + '.bin')
        .then(response => {
          if (!response.ok) throw new Error('Не удалось загрузить часть карты.');
          return response.arrayBuffer();
        })
        .catch(error => {
          this.pending.delete(index);
          throw error;
        });
      this.pending.set(index, request);
    }
    return this.pending.get(index);
  }

  async getBytes(offset, length, signal) {
    const first = Math.floor(offset / this.chunkSize);
    const last = Math.floor((offset + length - 1) / this.chunkSize);
    const requests = [];
    for (let index = first; index <= last; index++) requests.push(this.chunk(index));
    const pieces = await Promise.all(requests);
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    const bytes = new Uint8Array(length);
    let written = 0;
    pieces.forEach((piece, i) => {
      const start = i === 0 ? offset % this.chunkSize : 0;
      const size = Math.min(piece.byteLength - start, length - written);
      bytes.set(new Uint8Array(piece, start, size), written);
      written += size;
    });
    return {data: bytes.buffer};
  }
}
