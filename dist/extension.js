"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// node_modules/pngjs/lib/chunkstream.js
var require_chunkstream = __commonJS({
  "node_modules/pngjs/lib/chunkstream.js"(exports2, module2) {
    "use strict";
    var util = require("util");
    var Stream = require("stream");
    var ChunkStream = module2.exports = function() {
      Stream.call(this);
      this._buffers = [];
      this._buffered = 0;
      this._reads = [];
      this._paused = false;
      this._encoding = "utf8";
      this.writable = true;
    };
    util.inherits(ChunkStream, Stream);
    ChunkStream.prototype.read = function(length, callback) {
      this._reads.push({
        length: Math.abs(length),
        // if length < 0 then at most this length
        allowLess: length < 0,
        func: callback
      });
      process.nextTick(
        function() {
          this._process();
          if (this._paused && this._reads && this._reads.length > 0) {
            this._paused = false;
            this.emit("drain");
          }
        }.bind(this)
      );
    };
    ChunkStream.prototype.write = function(data, encoding) {
      if (!this.writable) {
        this.emit("error", new Error("Stream not writable"));
        return false;
      }
      let dataBuffer;
      if (Buffer.isBuffer(data)) {
        dataBuffer = data;
      } else {
        dataBuffer = Buffer.from(data, encoding || this._encoding);
      }
      this._buffers.push(dataBuffer);
      this._buffered += dataBuffer.length;
      this._process();
      if (this._reads && this._reads.length === 0) {
        this._paused = true;
      }
      return this.writable && !this._paused;
    };
    ChunkStream.prototype.end = function(data, encoding) {
      if (data) {
        this.write(data, encoding);
      }
      this.writable = false;
      if (!this._buffers) {
        return;
      }
      if (this._buffers.length === 0) {
        this._end();
      } else {
        this._buffers.push(null);
        this._process();
      }
    };
    ChunkStream.prototype.destroySoon = ChunkStream.prototype.end;
    ChunkStream.prototype._end = function() {
      if (this._reads.length > 0) {
        this.emit("error", new Error("Unexpected end of input"));
      }
      this.destroy();
    };
    ChunkStream.prototype.destroy = function() {
      if (!this._buffers) {
        return;
      }
      this.writable = false;
      this._reads = null;
      this._buffers = null;
      this.emit("close");
    };
    ChunkStream.prototype._processReadAllowingLess = function(read) {
      this._reads.shift();
      let smallerBuf = this._buffers[0];
      if (smallerBuf.length > read.length) {
        this._buffered -= read.length;
        this._buffers[0] = smallerBuf.slice(read.length);
        read.func.call(this, smallerBuf.slice(0, read.length));
      } else {
        this._buffered -= smallerBuf.length;
        this._buffers.shift();
        read.func.call(this, smallerBuf);
      }
    };
    ChunkStream.prototype._processRead = function(read) {
      this._reads.shift();
      let pos = 0;
      let count = 0;
      let data = Buffer.alloc(read.length);
      while (pos < read.length) {
        let buf = this._buffers[count++];
        let len = Math.min(buf.length, read.length - pos);
        buf.copy(data, pos, 0, len);
        pos += len;
        if (len !== buf.length) {
          this._buffers[--count] = buf.slice(len);
        }
      }
      if (count > 0) {
        this._buffers.splice(0, count);
      }
      this._buffered -= read.length;
      read.func.call(this, data);
    };
    ChunkStream.prototype._process = function() {
      try {
        while (this._buffered > 0 && this._reads && this._reads.length > 0) {
          let read = this._reads[0];
          if (read.allowLess) {
            this._processReadAllowingLess(read);
          } else if (this._buffered >= read.length) {
            this._processRead(read);
          } else {
            break;
          }
        }
        if (this._buffers && !this.writable) {
          this._end();
        }
      } catch (ex) {
        this.emit("error", ex);
      }
    };
  }
});

// node_modules/pngjs/lib/interlace.js
var require_interlace = __commonJS({
  "node_modules/pngjs/lib/interlace.js"(exports2) {
    "use strict";
    var imagePasses = [
      {
        // pass 1 - 1px
        x: [0],
        y: [0]
      },
      {
        // pass 2 - 1px
        x: [4],
        y: [0]
      },
      {
        // pass 3 - 2px
        x: [0, 4],
        y: [4]
      },
      {
        // pass 4 - 4px
        x: [2, 6],
        y: [0, 4]
      },
      {
        // pass 5 - 8px
        x: [0, 2, 4, 6],
        y: [2, 6]
      },
      {
        // pass 6 - 16px
        x: [1, 3, 5, 7],
        y: [0, 2, 4, 6]
      },
      {
        // pass 7 - 32px
        x: [0, 1, 2, 3, 4, 5, 6, 7],
        y: [1, 3, 5, 7]
      }
    ];
    exports2.getImagePasses = function(width, height) {
      let images = [];
      let xLeftOver = width % 8;
      let yLeftOver = height % 8;
      let xRepeats = (width - xLeftOver) / 8;
      let yRepeats = (height - yLeftOver) / 8;
      for (let i = 0; i < imagePasses.length; i++) {
        let pass = imagePasses[i];
        let passWidth = xRepeats * pass.x.length;
        let passHeight = yRepeats * pass.y.length;
        for (let j = 0; j < pass.x.length; j++) {
          if (pass.x[j] < xLeftOver) {
            passWidth++;
          } else {
            break;
          }
        }
        for (let j = 0; j < pass.y.length; j++) {
          if (pass.y[j] < yLeftOver) {
            passHeight++;
          } else {
            break;
          }
        }
        if (passWidth > 0 && passHeight > 0) {
          images.push({ width: passWidth, height: passHeight, index: i });
        }
      }
      return images;
    };
    exports2.getInterlaceIterator = function(width) {
      return function(x, y, pass) {
        let outerXLeftOver = x % imagePasses[pass].x.length;
        let outerX = (x - outerXLeftOver) / imagePasses[pass].x.length * 8 + imagePasses[pass].x[outerXLeftOver];
        let outerYLeftOver = y % imagePasses[pass].y.length;
        let outerY = (y - outerYLeftOver) / imagePasses[pass].y.length * 8 + imagePasses[pass].y[outerYLeftOver];
        return outerX * 4 + outerY * width * 4;
      };
    };
  }
});

// node_modules/pngjs/lib/paeth-predictor.js
var require_paeth_predictor = __commonJS({
  "node_modules/pngjs/lib/paeth-predictor.js"(exports2, module2) {
    "use strict";
    module2.exports = function paethPredictor(left, above, upLeft) {
      let paeth = left + above - upLeft;
      let pLeft = Math.abs(paeth - left);
      let pAbove = Math.abs(paeth - above);
      let pUpLeft = Math.abs(paeth - upLeft);
      if (pLeft <= pAbove && pLeft <= pUpLeft) {
        return left;
      }
      if (pAbove <= pUpLeft) {
        return above;
      }
      return upLeft;
    };
  }
});

// node_modules/pngjs/lib/filter-parse.js
var require_filter_parse = __commonJS({
  "node_modules/pngjs/lib/filter-parse.js"(exports2, module2) {
    "use strict";
    var interlaceUtils = require_interlace();
    var paethPredictor = require_paeth_predictor();
    function getByteWidth(width, bpp, depth) {
      let byteWidth = width * bpp;
      if (depth !== 8) {
        byteWidth = Math.ceil(byteWidth / (8 / depth));
      }
      return byteWidth;
    }
    var Filter = module2.exports = function(bitmapInfo, dependencies) {
      let width = bitmapInfo.width;
      let height = bitmapInfo.height;
      let interlace = bitmapInfo.interlace;
      let bpp = bitmapInfo.bpp;
      let depth = bitmapInfo.depth;
      this.read = dependencies.read;
      this.write = dependencies.write;
      this.complete = dependencies.complete;
      this._imageIndex = 0;
      this._images = [];
      if (interlace) {
        let passes = interlaceUtils.getImagePasses(width, height);
        for (let i = 0; i < passes.length; i++) {
          this._images.push({
            byteWidth: getByteWidth(passes[i].width, bpp, depth),
            height: passes[i].height,
            lineIndex: 0
          });
        }
      } else {
        this._images.push({
          byteWidth: getByteWidth(width, bpp, depth),
          height,
          lineIndex: 0
        });
      }
      if (depth === 8) {
        this._xComparison = bpp;
      } else if (depth === 16) {
        this._xComparison = bpp * 2;
      } else {
        this._xComparison = 1;
      }
    };
    Filter.prototype.start = function() {
      this.read(
        this._images[this._imageIndex].byteWidth + 1,
        this._reverseFilterLine.bind(this)
      );
    };
    Filter.prototype._unFilterType1 = function(rawData, unfilteredLine, byteWidth) {
      let xComparison = this._xComparison;
      let xBiggerThan = xComparison - 1;
      for (let x = 0; x < byteWidth; x++) {
        let rawByte = rawData[1 + x];
        let f1Left = x > xBiggerThan ? unfilteredLine[x - xComparison] : 0;
        unfilteredLine[x] = rawByte + f1Left;
      }
    };
    Filter.prototype._unFilterType2 = function(rawData, unfilteredLine, byteWidth) {
      let lastLine = this._lastLine;
      for (let x = 0; x < byteWidth; x++) {
        let rawByte = rawData[1 + x];
        let f2Up = lastLine ? lastLine[x] : 0;
        unfilteredLine[x] = rawByte + f2Up;
      }
    };
    Filter.prototype._unFilterType3 = function(rawData, unfilteredLine, byteWidth) {
      let xComparison = this._xComparison;
      let xBiggerThan = xComparison - 1;
      let lastLine = this._lastLine;
      for (let x = 0; x < byteWidth; x++) {
        let rawByte = rawData[1 + x];
        let f3Up = lastLine ? lastLine[x] : 0;
        let f3Left = x > xBiggerThan ? unfilteredLine[x - xComparison] : 0;
        let f3Add = Math.floor((f3Left + f3Up) / 2);
        unfilteredLine[x] = rawByte + f3Add;
      }
    };
    Filter.prototype._unFilterType4 = function(rawData, unfilteredLine, byteWidth) {
      let xComparison = this._xComparison;
      let xBiggerThan = xComparison - 1;
      let lastLine = this._lastLine;
      for (let x = 0; x < byteWidth; x++) {
        let rawByte = rawData[1 + x];
        let f4Up = lastLine ? lastLine[x] : 0;
        let f4Left = x > xBiggerThan ? unfilteredLine[x - xComparison] : 0;
        let f4UpLeft = x > xBiggerThan && lastLine ? lastLine[x - xComparison] : 0;
        let f4Add = paethPredictor(f4Left, f4Up, f4UpLeft);
        unfilteredLine[x] = rawByte + f4Add;
      }
    };
    Filter.prototype._reverseFilterLine = function(rawData) {
      let filter = rawData[0];
      let unfilteredLine;
      let currentImage = this._images[this._imageIndex];
      let byteWidth = currentImage.byteWidth;
      if (filter === 0) {
        unfilteredLine = rawData.slice(1, byteWidth + 1);
      } else {
        unfilteredLine = Buffer.alloc(byteWidth);
        switch (filter) {
          case 1:
            this._unFilterType1(rawData, unfilteredLine, byteWidth);
            break;
          case 2:
            this._unFilterType2(rawData, unfilteredLine, byteWidth);
            break;
          case 3:
            this._unFilterType3(rawData, unfilteredLine, byteWidth);
            break;
          case 4:
            this._unFilterType4(rawData, unfilteredLine, byteWidth);
            break;
          default:
            throw new Error("Unrecognised filter type - " + filter);
        }
      }
      this.write(unfilteredLine);
      currentImage.lineIndex++;
      if (currentImage.lineIndex >= currentImage.height) {
        this._lastLine = null;
        this._imageIndex++;
        currentImage = this._images[this._imageIndex];
      } else {
        this._lastLine = unfilteredLine;
      }
      if (currentImage) {
        this.read(currentImage.byteWidth + 1, this._reverseFilterLine.bind(this));
      } else {
        this._lastLine = null;
        this.complete();
      }
    };
  }
});

// node_modules/pngjs/lib/filter-parse-async.js
var require_filter_parse_async = __commonJS({
  "node_modules/pngjs/lib/filter-parse-async.js"(exports2, module2) {
    "use strict";
    var util = require("util");
    var ChunkStream = require_chunkstream();
    var Filter = require_filter_parse();
    var FilterAsync = module2.exports = function(bitmapInfo) {
      ChunkStream.call(this);
      let buffers = [];
      let that = this;
      this._filter = new Filter(bitmapInfo, {
        read: this.read.bind(this),
        write: function(buffer) {
          buffers.push(buffer);
        },
        complete: function() {
          that.emit("complete", Buffer.concat(buffers));
        }
      });
      this._filter.start();
    };
    util.inherits(FilterAsync, ChunkStream);
  }
});

// node_modules/pngjs/lib/constants.js
var require_constants = __commonJS({
  "node_modules/pngjs/lib/constants.js"(exports2, module2) {
    "use strict";
    module2.exports = {
      PNG_SIGNATURE: [137, 80, 78, 71, 13, 10, 26, 10],
      TYPE_IHDR: 1229472850,
      TYPE_IEND: 1229278788,
      TYPE_IDAT: 1229209940,
      TYPE_PLTE: 1347179589,
      TYPE_tRNS: 1951551059,
      // eslint-disable-line camelcase
      TYPE_gAMA: 1732332865,
      // eslint-disable-line camelcase
      // color-type bits
      COLORTYPE_GRAYSCALE: 0,
      COLORTYPE_PALETTE: 1,
      COLORTYPE_COLOR: 2,
      COLORTYPE_ALPHA: 4,
      // e.g. grayscale and alpha
      // color-type combinations
      COLORTYPE_PALETTE_COLOR: 3,
      COLORTYPE_COLOR_ALPHA: 6,
      COLORTYPE_TO_BPP_MAP: {
        0: 1,
        2: 3,
        3: 1,
        4: 2,
        6: 4
      },
      GAMMA_DIVISION: 1e5
    };
  }
});

// node_modules/pngjs/lib/crc.js
var require_crc = __commonJS({
  "node_modules/pngjs/lib/crc.js"(exports2, module2) {
    "use strict";
    var crcTable = [];
    (function() {
      for (let i = 0; i < 256; i++) {
        let currentCrc = i;
        for (let j = 0; j < 8; j++) {
          if (currentCrc & 1) {
            currentCrc = 3988292384 ^ currentCrc >>> 1;
          } else {
            currentCrc = currentCrc >>> 1;
          }
        }
        crcTable[i] = currentCrc;
      }
    })();
    var CrcCalculator = module2.exports = function() {
      this._crc = -1;
    };
    CrcCalculator.prototype.write = function(data) {
      for (let i = 0; i < data.length; i++) {
        this._crc = crcTable[(this._crc ^ data[i]) & 255] ^ this._crc >>> 8;
      }
      return true;
    };
    CrcCalculator.prototype.crc32 = function() {
      return this._crc ^ -1;
    };
    CrcCalculator.crc32 = function(buf) {
      let crc = -1;
      for (let i = 0; i < buf.length; i++) {
        crc = crcTable[(crc ^ buf[i]) & 255] ^ crc >>> 8;
      }
      return crc ^ -1;
    };
  }
});

// node_modules/pngjs/lib/parser.js
var require_parser = __commonJS({
  "node_modules/pngjs/lib/parser.js"(exports2, module2) {
    "use strict";
    var constants = require_constants();
    var CrcCalculator = require_crc();
    var Parser = module2.exports = function(options, dependencies) {
      this._options = options;
      options.checkCRC = options.checkCRC !== false;
      this._hasIHDR = false;
      this._hasIEND = false;
      this._emittedHeadersFinished = false;
      this._palette = [];
      this._colorType = 0;
      this._chunks = {};
      this._chunks[constants.TYPE_IHDR] = this._handleIHDR.bind(this);
      this._chunks[constants.TYPE_IEND] = this._handleIEND.bind(this);
      this._chunks[constants.TYPE_IDAT] = this._handleIDAT.bind(this);
      this._chunks[constants.TYPE_PLTE] = this._handlePLTE.bind(this);
      this._chunks[constants.TYPE_tRNS] = this._handleTRNS.bind(this);
      this._chunks[constants.TYPE_gAMA] = this._handleGAMA.bind(this);
      this.read = dependencies.read;
      this.error = dependencies.error;
      this.metadata = dependencies.metadata;
      this.gamma = dependencies.gamma;
      this.transColor = dependencies.transColor;
      this.palette = dependencies.palette;
      this.parsed = dependencies.parsed;
      this.inflateData = dependencies.inflateData;
      this.finished = dependencies.finished;
      this.simpleTransparency = dependencies.simpleTransparency;
      this.headersFinished = dependencies.headersFinished || function() {
      };
    };
    Parser.prototype.start = function() {
      this.read(constants.PNG_SIGNATURE.length, this._parseSignature.bind(this));
    };
    Parser.prototype._parseSignature = function(data) {
      let signature = constants.PNG_SIGNATURE;
      for (let i = 0; i < signature.length; i++) {
        if (data[i] !== signature[i]) {
          this.error(new Error("Invalid file signature"));
          return;
        }
      }
      this.read(8, this._parseChunkBegin.bind(this));
    };
    Parser.prototype._parseChunkBegin = function(data) {
      let length = data.readUInt32BE(0);
      let type = data.readUInt32BE(4);
      let name = "";
      for (let i = 4; i < 8; i++) {
        name += String.fromCharCode(data[i]);
      }
      let ancillary = Boolean(data[4] & 32);
      if (!this._hasIHDR && type !== constants.TYPE_IHDR) {
        this.error(new Error("Expected IHDR on beggining"));
        return;
      }
      this._crc = new CrcCalculator();
      this._crc.write(Buffer.from(name));
      if (this._chunks[type]) {
        return this._chunks[type](length);
      }
      if (!ancillary) {
        this.error(new Error("Unsupported critical chunk type " + name));
        return;
      }
      this.read(length + 4, this._skipChunk.bind(this));
    };
    Parser.prototype._skipChunk = function() {
      this.read(8, this._parseChunkBegin.bind(this));
    };
    Parser.prototype._handleChunkEnd = function() {
      this.read(4, this._parseChunkEnd.bind(this));
    };
    Parser.prototype._parseChunkEnd = function(data) {
      let fileCrc = data.readInt32BE(0);
      let calcCrc = this._crc.crc32();
      if (this._options.checkCRC && calcCrc !== fileCrc) {
        this.error(new Error("Crc error - " + fileCrc + " - " + calcCrc));
        return;
      }
      if (!this._hasIEND) {
        this.read(8, this._parseChunkBegin.bind(this));
      }
    };
    Parser.prototype._handleIHDR = function(length) {
      this.read(length, this._parseIHDR.bind(this));
    };
    Parser.prototype._parseIHDR = function(data) {
      this._crc.write(data);
      let width = data.readUInt32BE(0);
      let height = data.readUInt32BE(4);
      let depth = data[8];
      let colorType = data[9];
      let compr = data[10];
      let filter = data[11];
      let interlace = data[12];
      if (depth !== 8 && depth !== 4 && depth !== 2 && depth !== 1 && depth !== 16) {
        this.error(new Error("Unsupported bit depth " + depth));
        return;
      }
      if (!(colorType in constants.COLORTYPE_TO_BPP_MAP)) {
        this.error(new Error("Unsupported color type"));
        return;
      }
      if (compr !== 0) {
        this.error(new Error("Unsupported compression method"));
        return;
      }
      if (filter !== 0) {
        this.error(new Error("Unsupported filter method"));
        return;
      }
      if (interlace !== 0 && interlace !== 1) {
        this.error(new Error("Unsupported interlace method"));
        return;
      }
      this._colorType = colorType;
      let bpp = constants.COLORTYPE_TO_BPP_MAP[this._colorType];
      this._hasIHDR = true;
      this.metadata({
        width,
        height,
        depth,
        interlace: Boolean(interlace),
        palette: Boolean(colorType & constants.COLORTYPE_PALETTE),
        color: Boolean(colorType & constants.COLORTYPE_COLOR),
        alpha: Boolean(colorType & constants.COLORTYPE_ALPHA),
        bpp,
        colorType
      });
      this._handleChunkEnd();
    };
    Parser.prototype._handlePLTE = function(length) {
      this.read(length, this._parsePLTE.bind(this));
    };
    Parser.prototype._parsePLTE = function(data) {
      this._crc.write(data);
      let entries = Math.floor(data.length / 3);
      for (let i = 0; i < entries; i++) {
        this._palette.push([data[i * 3], data[i * 3 + 1], data[i * 3 + 2], 255]);
      }
      this.palette(this._palette);
      this._handleChunkEnd();
    };
    Parser.prototype._handleTRNS = function(length) {
      this.simpleTransparency();
      this.read(length, this._parseTRNS.bind(this));
    };
    Parser.prototype._parseTRNS = function(data) {
      this._crc.write(data);
      if (this._colorType === constants.COLORTYPE_PALETTE_COLOR) {
        if (this._palette.length === 0) {
          this.error(new Error("Transparency chunk must be after palette"));
          return;
        }
        if (data.length > this._palette.length) {
          this.error(new Error("More transparent colors than palette size"));
          return;
        }
        for (let i = 0; i < data.length; i++) {
          this._palette[i][3] = data[i];
        }
        this.palette(this._palette);
      }
      if (this._colorType === constants.COLORTYPE_GRAYSCALE) {
        this.transColor([data.readUInt16BE(0)]);
      }
      if (this._colorType === constants.COLORTYPE_COLOR) {
        this.transColor([
          data.readUInt16BE(0),
          data.readUInt16BE(2),
          data.readUInt16BE(4)
        ]);
      }
      this._handleChunkEnd();
    };
    Parser.prototype._handleGAMA = function(length) {
      this.read(length, this._parseGAMA.bind(this));
    };
    Parser.prototype._parseGAMA = function(data) {
      this._crc.write(data);
      this.gamma(data.readUInt32BE(0) / constants.GAMMA_DIVISION);
      this._handleChunkEnd();
    };
    Parser.prototype._handleIDAT = function(length) {
      if (!this._emittedHeadersFinished) {
        this._emittedHeadersFinished = true;
        this.headersFinished();
      }
      this.read(-length, this._parseIDAT.bind(this, length));
    };
    Parser.prototype._parseIDAT = function(length, data) {
      this._crc.write(data);
      if (this._colorType === constants.COLORTYPE_PALETTE_COLOR && this._palette.length === 0) {
        throw new Error("Expected palette not found");
      }
      this.inflateData(data);
      let leftOverLength = length - data.length;
      if (leftOverLength > 0) {
        this._handleIDAT(leftOverLength);
      } else {
        this._handleChunkEnd();
      }
    };
    Parser.prototype._handleIEND = function(length) {
      this.read(length, this._parseIEND.bind(this));
    };
    Parser.prototype._parseIEND = function(data) {
      this._crc.write(data);
      this._hasIEND = true;
      this._handleChunkEnd();
      if (this.finished) {
        this.finished();
      }
    };
  }
});

// node_modules/pngjs/lib/bitmapper.js
var require_bitmapper = __commonJS({
  "node_modules/pngjs/lib/bitmapper.js"(exports2) {
    "use strict";
    var interlaceUtils = require_interlace();
    var pixelBppMapper = [
      // 0 - dummy entry
      function() {
      },
      // 1 - L
      // 0: 0, 1: 0, 2: 0, 3: 0xff
      function(pxData, data, pxPos, rawPos) {
        if (rawPos === data.length) {
          throw new Error("Ran out of data");
        }
        let pixel = data[rawPos];
        pxData[pxPos] = pixel;
        pxData[pxPos + 1] = pixel;
        pxData[pxPos + 2] = pixel;
        pxData[pxPos + 3] = 255;
      },
      // 2 - LA
      // 0: 0, 1: 0, 2: 0, 3: 1
      function(pxData, data, pxPos, rawPos) {
        if (rawPos + 1 >= data.length) {
          throw new Error("Ran out of data");
        }
        let pixel = data[rawPos];
        pxData[pxPos] = pixel;
        pxData[pxPos + 1] = pixel;
        pxData[pxPos + 2] = pixel;
        pxData[pxPos + 3] = data[rawPos + 1];
      },
      // 3 - RGB
      // 0: 0, 1: 1, 2: 2, 3: 0xff
      function(pxData, data, pxPos, rawPos) {
        if (rawPos + 2 >= data.length) {
          throw new Error("Ran out of data");
        }
        pxData[pxPos] = data[rawPos];
        pxData[pxPos + 1] = data[rawPos + 1];
        pxData[pxPos + 2] = data[rawPos + 2];
        pxData[pxPos + 3] = 255;
      },
      // 4 - RGBA
      // 0: 0, 1: 1, 2: 2, 3: 3
      function(pxData, data, pxPos, rawPos) {
        if (rawPos + 3 >= data.length) {
          throw new Error("Ran out of data");
        }
        pxData[pxPos] = data[rawPos];
        pxData[pxPos + 1] = data[rawPos + 1];
        pxData[pxPos + 2] = data[rawPos + 2];
        pxData[pxPos + 3] = data[rawPos + 3];
      }
    ];
    var pixelBppCustomMapper = [
      // 0 - dummy entry
      function() {
      },
      // 1 - L
      // 0: 0, 1: 0, 2: 0, 3: 0xff
      function(pxData, pixelData, pxPos, maxBit) {
        let pixel = pixelData[0];
        pxData[pxPos] = pixel;
        pxData[pxPos + 1] = pixel;
        pxData[pxPos + 2] = pixel;
        pxData[pxPos + 3] = maxBit;
      },
      // 2 - LA
      // 0: 0, 1: 0, 2: 0, 3: 1
      function(pxData, pixelData, pxPos) {
        let pixel = pixelData[0];
        pxData[pxPos] = pixel;
        pxData[pxPos + 1] = pixel;
        pxData[pxPos + 2] = pixel;
        pxData[pxPos + 3] = pixelData[1];
      },
      // 3 - RGB
      // 0: 0, 1: 1, 2: 2, 3: 0xff
      function(pxData, pixelData, pxPos, maxBit) {
        pxData[pxPos] = pixelData[0];
        pxData[pxPos + 1] = pixelData[1];
        pxData[pxPos + 2] = pixelData[2];
        pxData[pxPos + 3] = maxBit;
      },
      // 4 - RGBA
      // 0: 0, 1: 1, 2: 2, 3: 3
      function(pxData, pixelData, pxPos) {
        pxData[pxPos] = pixelData[0];
        pxData[pxPos + 1] = pixelData[1];
        pxData[pxPos + 2] = pixelData[2];
        pxData[pxPos + 3] = pixelData[3];
      }
    ];
    function bitRetriever(data, depth) {
      let leftOver = [];
      let i = 0;
      function split() {
        if (i === data.length) {
          throw new Error("Ran out of data");
        }
        let byte = data[i];
        i++;
        let byte8, byte7, byte6, byte5, byte4, byte3, byte2, byte1;
        switch (depth) {
          default:
            throw new Error("unrecognised depth");
          case 16:
            byte2 = data[i];
            i++;
            leftOver.push((byte << 8) + byte2);
            break;
          case 4:
            byte2 = byte & 15;
            byte1 = byte >> 4;
            leftOver.push(byte1, byte2);
            break;
          case 2:
            byte4 = byte & 3;
            byte3 = byte >> 2 & 3;
            byte2 = byte >> 4 & 3;
            byte1 = byte >> 6 & 3;
            leftOver.push(byte1, byte2, byte3, byte4);
            break;
          case 1:
            byte8 = byte & 1;
            byte7 = byte >> 1 & 1;
            byte6 = byte >> 2 & 1;
            byte5 = byte >> 3 & 1;
            byte4 = byte >> 4 & 1;
            byte3 = byte >> 5 & 1;
            byte2 = byte >> 6 & 1;
            byte1 = byte >> 7 & 1;
            leftOver.push(byte1, byte2, byte3, byte4, byte5, byte6, byte7, byte8);
            break;
        }
      }
      return {
        get: function(count) {
          while (leftOver.length < count) {
            split();
          }
          let returner = leftOver.slice(0, count);
          leftOver = leftOver.slice(count);
          return returner;
        },
        resetAfterLine: function() {
          leftOver.length = 0;
        },
        end: function() {
          if (i !== data.length) {
            throw new Error("extra data found");
          }
        }
      };
    }
    function mapImage8Bit(image, pxData, getPxPos, bpp, data, rawPos) {
      let imageWidth = image.width;
      let imageHeight = image.height;
      let imagePass = image.index;
      for (let y = 0; y < imageHeight; y++) {
        for (let x = 0; x < imageWidth; x++) {
          let pxPos = getPxPos(x, y, imagePass);
          pixelBppMapper[bpp](pxData, data, pxPos, rawPos);
          rawPos += bpp;
        }
      }
      return rawPos;
    }
    function mapImageCustomBit(image, pxData, getPxPos, bpp, bits, maxBit) {
      let imageWidth = image.width;
      let imageHeight = image.height;
      let imagePass = image.index;
      for (let y = 0; y < imageHeight; y++) {
        for (let x = 0; x < imageWidth; x++) {
          let pixelData = bits.get(bpp);
          let pxPos = getPxPos(x, y, imagePass);
          pixelBppCustomMapper[bpp](pxData, pixelData, pxPos, maxBit);
        }
        bits.resetAfterLine();
      }
    }
    exports2.dataToBitMap = function(data, bitmapInfo) {
      let width = bitmapInfo.width;
      let height = bitmapInfo.height;
      let depth = bitmapInfo.depth;
      let bpp = bitmapInfo.bpp;
      let interlace = bitmapInfo.interlace;
      let bits;
      if (depth !== 8) {
        bits = bitRetriever(data, depth);
      }
      let pxData;
      if (depth <= 8) {
        pxData = Buffer.alloc(width * height * 4);
      } else {
        pxData = new Uint16Array(width * height * 4);
      }
      let maxBit = Math.pow(2, depth) - 1;
      let rawPos = 0;
      let images;
      let getPxPos;
      if (interlace) {
        images = interlaceUtils.getImagePasses(width, height);
        getPxPos = interlaceUtils.getInterlaceIterator(width, height);
      } else {
        let nonInterlacedPxPos = 0;
        getPxPos = function() {
          let returner = nonInterlacedPxPos;
          nonInterlacedPxPos += 4;
          return returner;
        };
        images = [{ width, height }];
      }
      for (let imageIndex = 0; imageIndex < images.length; imageIndex++) {
        if (depth === 8) {
          rawPos = mapImage8Bit(
            images[imageIndex],
            pxData,
            getPxPos,
            bpp,
            data,
            rawPos
          );
        } else {
          mapImageCustomBit(
            images[imageIndex],
            pxData,
            getPxPos,
            bpp,
            bits,
            maxBit
          );
        }
      }
      if (depth === 8) {
        if (rawPos !== data.length) {
          throw new Error("extra data found");
        }
      } else {
        bits.end();
      }
      return pxData;
    };
  }
});

// node_modules/pngjs/lib/format-normaliser.js
var require_format_normaliser = __commonJS({
  "node_modules/pngjs/lib/format-normaliser.js"(exports2, module2) {
    "use strict";
    function dePalette(indata, outdata, width, height, palette) {
      let pxPos = 0;
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          let color = palette[indata[pxPos]];
          if (!color) {
            throw new Error("index " + indata[pxPos] + " not in palette");
          }
          for (let i = 0; i < 4; i++) {
            outdata[pxPos + i] = color[i];
          }
          pxPos += 4;
        }
      }
    }
    function replaceTransparentColor(indata, outdata, width, height, transColor) {
      let pxPos = 0;
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          let makeTrans = false;
          if (transColor.length === 1) {
            if (transColor[0] === indata[pxPos]) {
              makeTrans = true;
            }
          } else if (transColor[0] === indata[pxPos] && transColor[1] === indata[pxPos + 1] && transColor[2] === indata[pxPos + 2]) {
            makeTrans = true;
          }
          if (makeTrans) {
            for (let i = 0; i < 4; i++) {
              outdata[pxPos + i] = 0;
            }
          }
          pxPos += 4;
        }
      }
    }
    function scaleDepth(indata, outdata, width, height, depth) {
      let maxOutSample = 255;
      let maxInSample = Math.pow(2, depth) - 1;
      let pxPos = 0;
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          for (let i = 0; i < 4; i++) {
            outdata[pxPos + i] = Math.floor(
              indata[pxPos + i] * maxOutSample / maxInSample + 0.5
            );
          }
          pxPos += 4;
        }
      }
    }
    module2.exports = function(indata, imageData, skipRescale = false) {
      let depth = imageData.depth;
      let width = imageData.width;
      let height = imageData.height;
      let colorType = imageData.colorType;
      let transColor = imageData.transColor;
      let palette = imageData.palette;
      let outdata = indata;
      if (colorType === 3) {
        dePalette(indata, outdata, width, height, palette);
      } else {
        if (transColor) {
          replaceTransparentColor(indata, outdata, width, height, transColor);
        }
        if (depth !== 8 && !skipRescale) {
          if (depth === 16) {
            outdata = Buffer.alloc(width * height * 4);
          }
          scaleDepth(indata, outdata, width, height, depth);
        }
      }
      return outdata;
    };
  }
});

// node_modules/pngjs/lib/parser-async.js
var require_parser_async = __commonJS({
  "node_modules/pngjs/lib/parser-async.js"(exports2, module2) {
    "use strict";
    var util = require("util");
    var zlib = require("zlib");
    var ChunkStream = require_chunkstream();
    var FilterAsync = require_filter_parse_async();
    var Parser = require_parser();
    var bitmapper = require_bitmapper();
    var formatNormaliser = require_format_normaliser();
    var ParserAsync = module2.exports = function(options) {
      ChunkStream.call(this);
      this._parser = new Parser(options, {
        read: this.read.bind(this),
        error: this._handleError.bind(this),
        metadata: this._handleMetaData.bind(this),
        gamma: this.emit.bind(this, "gamma"),
        palette: this._handlePalette.bind(this),
        transColor: this._handleTransColor.bind(this),
        finished: this._finished.bind(this),
        inflateData: this._inflateData.bind(this),
        simpleTransparency: this._simpleTransparency.bind(this),
        headersFinished: this._headersFinished.bind(this)
      });
      this._options = options;
      this.writable = true;
      this._parser.start();
    };
    util.inherits(ParserAsync, ChunkStream);
    ParserAsync.prototype._handleError = function(err) {
      this.emit("error", err);
      this.writable = false;
      this.destroy();
      if (this._inflate && this._inflate.destroy) {
        this._inflate.destroy();
      }
      if (this._filter) {
        this._filter.destroy();
        this._filter.on("error", function() {
        });
      }
      this.errord = true;
    };
    ParserAsync.prototype._inflateData = function(data) {
      if (!this._inflate) {
        if (this._bitmapInfo.interlace) {
          this._inflate = zlib.createInflate();
          this._inflate.on("error", this.emit.bind(this, "error"));
          this._filter.on("complete", this._complete.bind(this));
          this._inflate.pipe(this._filter);
        } else {
          let rowSize = (this._bitmapInfo.width * this._bitmapInfo.bpp * this._bitmapInfo.depth + 7 >> 3) + 1;
          let imageSize = rowSize * this._bitmapInfo.height;
          let chunkSize = Math.max(imageSize, zlib.Z_MIN_CHUNK);
          this._inflate = zlib.createInflate({ chunkSize });
          let leftToInflate = imageSize;
          let emitError = this.emit.bind(this, "error");
          this._inflate.on("error", function(err) {
            if (!leftToInflate) {
              return;
            }
            emitError(err);
          });
          this._filter.on("complete", this._complete.bind(this));
          let filterWrite = this._filter.write.bind(this._filter);
          this._inflate.on("data", function(chunk) {
            if (!leftToInflate) {
              return;
            }
            if (chunk.length > leftToInflate) {
              chunk = chunk.slice(0, leftToInflate);
            }
            leftToInflate -= chunk.length;
            filterWrite(chunk);
          });
          this._inflate.on("end", this._filter.end.bind(this._filter));
        }
      }
      this._inflate.write(data);
    };
    ParserAsync.prototype._handleMetaData = function(metaData) {
      this._metaData = metaData;
      this._bitmapInfo = Object.create(metaData);
      this._filter = new FilterAsync(this._bitmapInfo);
    };
    ParserAsync.prototype._handleTransColor = function(transColor) {
      this._bitmapInfo.transColor = transColor;
    };
    ParserAsync.prototype._handlePalette = function(palette) {
      this._bitmapInfo.palette = palette;
    };
    ParserAsync.prototype._simpleTransparency = function() {
      this._metaData.alpha = true;
    };
    ParserAsync.prototype._headersFinished = function() {
      this.emit("metadata", this._metaData);
    };
    ParserAsync.prototype._finished = function() {
      if (this.errord) {
        return;
      }
      if (!this._inflate) {
        this.emit("error", "No Inflate block");
      } else {
        this._inflate.end();
      }
    };
    ParserAsync.prototype._complete = function(filteredData) {
      if (this.errord) {
        return;
      }
      let normalisedBitmapData;
      try {
        let bitmapData = bitmapper.dataToBitMap(filteredData, this._bitmapInfo);
        normalisedBitmapData = formatNormaliser(
          bitmapData,
          this._bitmapInfo,
          this._options.skipRescale
        );
        bitmapData = null;
      } catch (ex) {
        this._handleError(ex);
        return;
      }
      this.emit("parsed", normalisedBitmapData);
    };
  }
});

// node_modules/pngjs/lib/bitpacker.js
var require_bitpacker = __commonJS({
  "node_modules/pngjs/lib/bitpacker.js"(exports2, module2) {
    "use strict";
    var constants = require_constants();
    module2.exports = function(dataIn, width, height, options) {
      let outHasAlpha = [constants.COLORTYPE_COLOR_ALPHA, constants.COLORTYPE_ALPHA].indexOf(
        options.colorType
      ) !== -1;
      if (options.colorType === options.inputColorType) {
        let bigEndian = (function() {
          let buffer = new ArrayBuffer(2);
          new DataView(buffer).setInt16(
            0,
            256,
            true
            /* littleEndian */
          );
          return new Int16Array(buffer)[0] !== 256;
        })();
        if (options.bitDepth === 8 || options.bitDepth === 16 && bigEndian) {
          return dataIn;
        }
      }
      let data = options.bitDepth !== 16 ? dataIn : new Uint16Array(dataIn.buffer);
      let maxValue = 255;
      let inBpp = constants.COLORTYPE_TO_BPP_MAP[options.inputColorType];
      if (inBpp === 4 && !options.inputHasAlpha) {
        inBpp = 3;
      }
      let outBpp = constants.COLORTYPE_TO_BPP_MAP[options.colorType];
      if (options.bitDepth === 16) {
        maxValue = 65535;
        outBpp *= 2;
      }
      let outData = Buffer.alloc(width * height * outBpp);
      let inIndex = 0;
      let outIndex = 0;
      let bgColor = options.bgColor || {};
      if (bgColor.red === void 0) {
        bgColor.red = maxValue;
      }
      if (bgColor.green === void 0) {
        bgColor.green = maxValue;
      }
      if (bgColor.blue === void 0) {
        bgColor.blue = maxValue;
      }
      function getRGBA() {
        let red;
        let green;
        let blue;
        let alpha = maxValue;
        switch (options.inputColorType) {
          case constants.COLORTYPE_COLOR_ALPHA:
            alpha = data[inIndex + 3];
            red = data[inIndex];
            green = data[inIndex + 1];
            blue = data[inIndex + 2];
            break;
          case constants.COLORTYPE_COLOR:
            red = data[inIndex];
            green = data[inIndex + 1];
            blue = data[inIndex + 2];
            break;
          case constants.COLORTYPE_ALPHA:
            alpha = data[inIndex + 1];
            red = data[inIndex];
            green = red;
            blue = red;
            break;
          case constants.COLORTYPE_GRAYSCALE:
            red = data[inIndex];
            green = red;
            blue = red;
            break;
          default:
            throw new Error(
              "input color type:" + options.inputColorType + " is not supported at present"
            );
        }
        if (options.inputHasAlpha) {
          if (!outHasAlpha) {
            alpha /= maxValue;
            red = Math.min(
              Math.max(Math.round((1 - alpha) * bgColor.red + alpha * red), 0),
              maxValue
            );
            green = Math.min(
              Math.max(Math.round((1 - alpha) * bgColor.green + alpha * green), 0),
              maxValue
            );
            blue = Math.min(
              Math.max(Math.round((1 - alpha) * bgColor.blue + alpha * blue), 0),
              maxValue
            );
          }
        }
        return { red, green, blue, alpha };
      }
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          let rgba = getRGBA(data, inIndex);
          switch (options.colorType) {
            case constants.COLORTYPE_COLOR_ALPHA:
            case constants.COLORTYPE_COLOR:
              if (options.bitDepth === 8) {
                outData[outIndex] = rgba.red;
                outData[outIndex + 1] = rgba.green;
                outData[outIndex + 2] = rgba.blue;
                if (outHasAlpha) {
                  outData[outIndex + 3] = rgba.alpha;
                }
              } else {
                outData.writeUInt16BE(rgba.red, outIndex);
                outData.writeUInt16BE(rgba.green, outIndex + 2);
                outData.writeUInt16BE(rgba.blue, outIndex + 4);
                if (outHasAlpha) {
                  outData.writeUInt16BE(rgba.alpha, outIndex + 6);
                }
              }
              break;
            case constants.COLORTYPE_ALPHA:
            case constants.COLORTYPE_GRAYSCALE: {
              let grayscale = (rgba.red + rgba.green + rgba.blue) / 3;
              if (options.bitDepth === 8) {
                outData[outIndex] = grayscale;
                if (outHasAlpha) {
                  outData[outIndex + 1] = rgba.alpha;
                }
              } else {
                outData.writeUInt16BE(grayscale, outIndex);
                if (outHasAlpha) {
                  outData.writeUInt16BE(rgba.alpha, outIndex + 2);
                }
              }
              break;
            }
            default:
              throw new Error("unrecognised color Type " + options.colorType);
          }
          inIndex += inBpp;
          outIndex += outBpp;
        }
      }
      return outData;
    };
  }
});

// node_modules/pngjs/lib/filter-pack.js
var require_filter_pack = __commonJS({
  "node_modules/pngjs/lib/filter-pack.js"(exports2, module2) {
    "use strict";
    var paethPredictor = require_paeth_predictor();
    function filterNone(pxData, pxPos, byteWidth, rawData, rawPos) {
      for (let x = 0; x < byteWidth; x++) {
        rawData[rawPos + x] = pxData[pxPos + x];
      }
    }
    function filterSumNone(pxData, pxPos, byteWidth) {
      let sum = 0;
      let length = pxPos + byteWidth;
      for (let i = pxPos; i < length; i++) {
        sum += Math.abs(pxData[i]);
      }
      return sum;
    }
    function filterSub(pxData, pxPos, byteWidth, rawData, rawPos, bpp) {
      for (let x = 0; x < byteWidth; x++) {
        let left = x >= bpp ? pxData[pxPos + x - bpp] : 0;
        let val = pxData[pxPos + x] - left;
        rawData[rawPos + x] = val;
      }
    }
    function filterSumSub(pxData, pxPos, byteWidth, bpp) {
      let sum = 0;
      for (let x = 0; x < byteWidth; x++) {
        let left = x >= bpp ? pxData[pxPos + x - bpp] : 0;
        let val = pxData[pxPos + x] - left;
        sum += Math.abs(val);
      }
      return sum;
    }
    function filterUp(pxData, pxPos, byteWidth, rawData, rawPos) {
      for (let x = 0; x < byteWidth; x++) {
        let up = pxPos > 0 ? pxData[pxPos + x - byteWidth] : 0;
        let val = pxData[pxPos + x] - up;
        rawData[rawPos + x] = val;
      }
    }
    function filterSumUp(pxData, pxPos, byteWidth) {
      let sum = 0;
      let length = pxPos + byteWidth;
      for (let x = pxPos; x < length; x++) {
        let up = pxPos > 0 ? pxData[x - byteWidth] : 0;
        let val = pxData[x] - up;
        sum += Math.abs(val);
      }
      return sum;
    }
    function filterAvg(pxData, pxPos, byteWidth, rawData, rawPos, bpp) {
      for (let x = 0; x < byteWidth; x++) {
        let left = x >= bpp ? pxData[pxPos + x - bpp] : 0;
        let up = pxPos > 0 ? pxData[pxPos + x - byteWidth] : 0;
        let val = pxData[pxPos + x] - (left + up >> 1);
        rawData[rawPos + x] = val;
      }
    }
    function filterSumAvg(pxData, pxPos, byteWidth, bpp) {
      let sum = 0;
      for (let x = 0; x < byteWidth; x++) {
        let left = x >= bpp ? pxData[pxPos + x - bpp] : 0;
        let up = pxPos > 0 ? pxData[pxPos + x - byteWidth] : 0;
        let val = pxData[pxPos + x] - (left + up >> 1);
        sum += Math.abs(val);
      }
      return sum;
    }
    function filterPaeth(pxData, pxPos, byteWidth, rawData, rawPos, bpp) {
      for (let x = 0; x < byteWidth; x++) {
        let left = x >= bpp ? pxData[pxPos + x - bpp] : 0;
        let up = pxPos > 0 ? pxData[pxPos + x - byteWidth] : 0;
        let upleft = pxPos > 0 && x >= bpp ? pxData[pxPos + x - (byteWidth + bpp)] : 0;
        let val = pxData[pxPos + x] - paethPredictor(left, up, upleft);
        rawData[rawPos + x] = val;
      }
    }
    function filterSumPaeth(pxData, pxPos, byteWidth, bpp) {
      let sum = 0;
      for (let x = 0; x < byteWidth; x++) {
        let left = x >= bpp ? pxData[pxPos + x - bpp] : 0;
        let up = pxPos > 0 ? pxData[pxPos + x - byteWidth] : 0;
        let upleft = pxPos > 0 && x >= bpp ? pxData[pxPos + x - (byteWidth + bpp)] : 0;
        let val = pxData[pxPos + x] - paethPredictor(left, up, upleft);
        sum += Math.abs(val);
      }
      return sum;
    }
    var filters = {
      0: filterNone,
      1: filterSub,
      2: filterUp,
      3: filterAvg,
      4: filterPaeth
    };
    var filterSums = {
      0: filterSumNone,
      1: filterSumSub,
      2: filterSumUp,
      3: filterSumAvg,
      4: filterSumPaeth
    };
    module2.exports = function(pxData, width, height, options, bpp) {
      let filterTypes;
      if (!("filterType" in options) || options.filterType === -1) {
        filterTypes = [0, 1, 2, 3, 4];
      } else if (typeof options.filterType === "number") {
        filterTypes = [options.filterType];
      } else {
        throw new Error("unrecognised filter types");
      }
      if (options.bitDepth === 16) {
        bpp *= 2;
      }
      let byteWidth = width * bpp;
      let rawPos = 0;
      let pxPos = 0;
      let rawData = Buffer.alloc((byteWidth + 1) * height);
      let sel = filterTypes[0];
      for (let y = 0; y < height; y++) {
        if (filterTypes.length > 1) {
          let min = Infinity;
          for (let i = 0; i < filterTypes.length; i++) {
            let sum = filterSums[filterTypes[i]](pxData, pxPos, byteWidth, bpp);
            if (sum < min) {
              sel = filterTypes[i];
              min = sum;
            }
          }
        }
        rawData[rawPos] = sel;
        rawPos++;
        filters[sel](pxData, pxPos, byteWidth, rawData, rawPos, bpp);
        rawPos += byteWidth;
        pxPos += byteWidth;
      }
      return rawData;
    };
  }
});

// node_modules/pngjs/lib/packer.js
var require_packer = __commonJS({
  "node_modules/pngjs/lib/packer.js"(exports2, module2) {
    "use strict";
    var constants = require_constants();
    var CrcStream = require_crc();
    var bitPacker = require_bitpacker();
    var filter = require_filter_pack();
    var zlib = require("zlib");
    var Packer = module2.exports = function(options) {
      this._options = options;
      options.deflateChunkSize = options.deflateChunkSize || 32 * 1024;
      options.deflateLevel = options.deflateLevel != null ? options.deflateLevel : 9;
      options.deflateStrategy = options.deflateStrategy != null ? options.deflateStrategy : 3;
      options.inputHasAlpha = options.inputHasAlpha != null ? options.inputHasAlpha : true;
      options.deflateFactory = options.deflateFactory || zlib.createDeflate;
      options.bitDepth = options.bitDepth || 8;
      options.colorType = typeof options.colorType === "number" ? options.colorType : constants.COLORTYPE_COLOR_ALPHA;
      options.inputColorType = typeof options.inputColorType === "number" ? options.inputColorType : constants.COLORTYPE_COLOR_ALPHA;
      if ([
        constants.COLORTYPE_GRAYSCALE,
        constants.COLORTYPE_COLOR,
        constants.COLORTYPE_COLOR_ALPHA,
        constants.COLORTYPE_ALPHA
      ].indexOf(options.colorType) === -1) {
        throw new Error(
          "option color type:" + options.colorType + " is not supported at present"
        );
      }
      if ([
        constants.COLORTYPE_GRAYSCALE,
        constants.COLORTYPE_COLOR,
        constants.COLORTYPE_COLOR_ALPHA,
        constants.COLORTYPE_ALPHA
      ].indexOf(options.inputColorType) === -1) {
        throw new Error(
          "option input color type:" + options.inputColorType + " is not supported at present"
        );
      }
      if (options.bitDepth !== 8 && options.bitDepth !== 16) {
        throw new Error(
          "option bit depth:" + options.bitDepth + " is not supported at present"
        );
      }
    };
    Packer.prototype.getDeflateOptions = function() {
      return {
        chunkSize: this._options.deflateChunkSize,
        level: this._options.deflateLevel,
        strategy: this._options.deflateStrategy
      };
    };
    Packer.prototype.createDeflate = function() {
      return this._options.deflateFactory(this.getDeflateOptions());
    };
    Packer.prototype.filterData = function(data, width, height) {
      let packedData = bitPacker(data, width, height, this._options);
      let bpp = constants.COLORTYPE_TO_BPP_MAP[this._options.colorType];
      let filteredData = filter(packedData, width, height, this._options, bpp);
      return filteredData;
    };
    Packer.prototype._packChunk = function(type, data) {
      let len = data ? data.length : 0;
      let buf = Buffer.alloc(len + 12);
      buf.writeUInt32BE(len, 0);
      buf.writeUInt32BE(type, 4);
      if (data) {
        data.copy(buf, 8);
      }
      buf.writeInt32BE(
        CrcStream.crc32(buf.slice(4, buf.length - 4)),
        buf.length - 4
      );
      return buf;
    };
    Packer.prototype.packGAMA = function(gamma) {
      let buf = Buffer.alloc(4);
      buf.writeUInt32BE(Math.floor(gamma * constants.GAMMA_DIVISION), 0);
      return this._packChunk(constants.TYPE_gAMA, buf);
    };
    Packer.prototype.packIHDR = function(width, height) {
      let buf = Buffer.alloc(13);
      buf.writeUInt32BE(width, 0);
      buf.writeUInt32BE(height, 4);
      buf[8] = this._options.bitDepth;
      buf[9] = this._options.colorType;
      buf[10] = 0;
      buf[11] = 0;
      buf[12] = 0;
      return this._packChunk(constants.TYPE_IHDR, buf);
    };
    Packer.prototype.packIDAT = function(data) {
      return this._packChunk(constants.TYPE_IDAT, data);
    };
    Packer.prototype.packIEND = function() {
      return this._packChunk(constants.TYPE_IEND, null);
    };
  }
});

// node_modules/pngjs/lib/packer-async.js
var require_packer_async = __commonJS({
  "node_modules/pngjs/lib/packer-async.js"(exports2, module2) {
    "use strict";
    var util = require("util");
    var Stream = require("stream");
    var constants = require_constants();
    var Packer = require_packer();
    var PackerAsync = module2.exports = function(opt) {
      Stream.call(this);
      let options = opt || {};
      this._packer = new Packer(options);
      this._deflate = this._packer.createDeflate();
      this.readable = true;
    };
    util.inherits(PackerAsync, Stream);
    PackerAsync.prototype.pack = function(data, width, height, gamma) {
      this.emit("data", Buffer.from(constants.PNG_SIGNATURE));
      this.emit("data", this._packer.packIHDR(width, height));
      if (gamma) {
        this.emit("data", this._packer.packGAMA(gamma));
      }
      let filteredData = this._packer.filterData(data, width, height);
      this._deflate.on("error", this.emit.bind(this, "error"));
      this._deflate.on(
        "data",
        function(compressedData) {
          this.emit("data", this._packer.packIDAT(compressedData));
        }.bind(this)
      );
      this._deflate.on(
        "end",
        function() {
          this.emit("data", this._packer.packIEND());
          this.emit("end");
        }.bind(this)
      );
      this._deflate.end(filteredData);
    };
  }
});

// node_modules/pngjs/lib/sync-inflate.js
var require_sync_inflate = __commonJS({
  "node_modules/pngjs/lib/sync-inflate.js"(exports2, module2) {
    "use strict";
    var assert = require("assert").ok;
    var zlib = require("zlib");
    var util = require("util");
    var kMaxLength = require("buffer").kMaxLength;
    function Inflate(opts) {
      if (!(this instanceof Inflate)) {
        return new Inflate(opts);
      }
      if (opts && opts.chunkSize < zlib.Z_MIN_CHUNK) {
        opts.chunkSize = zlib.Z_MIN_CHUNK;
      }
      zlib.Inflate.call(this, opts);
      this._offset = this._offset === void 0 ? this._outOffset : this._offset;
      this._buffer = this._buffer || this._outBuffer;
      if (opts && opts.maxLength != null) {
        this._maxLength = opts.maxLength;
      }
    }
    function createInflate(opts) {
      return new Inflate(opts);
    }
    function _close(engine, callback) {
      if (callback) {
        process.nextTick(callback);
      }
      if (!engine._handle) {
        return;
      }
      engine._handle.close();
      engine._handle = null;
    }
    Inflate.prototype._processChunk = function(chunk, flushFlag, asyncCb) {
      if (typeof asyncCb === "function") {
        return zlib.Inflate._processChunk.call(this, chunk, flushFlag, asyncCb);
      }
      let self = this;
      let availInBefore = chunk && chunk.length;
      let availOutBefore = this._chunkSize - this._offset;
      let leftToInflate = this._maxLength;
      let inOff = 0;
      let buffers = [];
      let nread = 0;
      let error;
      this.on("error", function(err) {
        error = err;
      });
      function handleChunk(availInAfter, availOutAfter) {
        if (self._hadError) {
          return;
        }
        let have = availOutBefore - availOutAfter;
        assert(have >= 0, "have should not go down");
        if (have > 0) {
          let out = self._buffer.slice(self._offset, self._offset + have);
          self._offset += have;
          if (out.length > leftToInflate) {
            out = out.slice(0, leftToInflate);
          }
          buffers.push(out);
          nread += out.length;
          leftToInflate -= out.length;
          if (leftToInflate === 0) {
            return false;
          }
        }
        if (availOutAfter === 0 || self._offset >= self._chunkSize) {
          availOutBefore = self._chunkSize;
          self._offset = 0;
          self._buffer = Buffer.allocUnsafe(self._chunkSize);
        }
        if (availOutAfter === 0) {
          inOff += availInBefore - availInAfter;
          availInBefore = availInAfter;
          return true;
        }
        return false;
      }
      assert(this._handle, "zlib binding closed");
      let res;
      do {
        res = this._handle.writeSync(
          flushFlag,
          chunk,
          // in
          inOff,
          // in_off
          availInBefore,
          // in_len
          this._buffer,
          // out
          this._offset,
          //out_off
          availOutBefore
        );
        res = res || this._writeState;
      } while (!this._hadError && handleChunk(res[0], res[1]));
      if (this._hadError) {
        throw error;
      }
      if (nread >= kMaxLength) {
        _close(this);
        throw new RangeError(
          "Cannot create final Buffer. It would be larger than 0x" + kMaxLength.toString(16) + " bytes"
        );
      }
      let buf = Buffer.concat(buffers, nread);
      _close(this);
      return buf;
    };
    util.inherits(Inflate, zlib.Inflate);
    function zlibBufferSync(engine, buffer) {
      if (typeof buffer === "string") {
        buffer = Buffer.from(buffer);
      }
      if (!(buffer instanceof Buffer)) {
        throw new TypeError("Not a string or buffer");
      }
      let flushFlag = engine._finishFlushFlag;
      if (flushFlag == null) {
        flushFlag = zlib.Z_FINISH;
      }
      return engine._processChunk(buffer, flushFlag);
    }
    function inflateSync(buffer, opts) {
      return zlibBufferSync(new Inflate(opts), buffer);
    }
    module2.exports = exports2 = inflateSync;
    exports2.Inflate = Inflate;
    exports2.createInflate = createInflate;
    exports2.inflateSync = inflateSync;
  }
});

// node_modules/pngjs/lib/sync-reader.js
var require_sync_reader = __commonJS({
  "node_modules/pngjs/lib/sync-reader.js"(exports2, module2) {
    "use strict";
    var SyncReader = module2.exports = function(buffer) {
      this._buffer = buffer;
      this._reads = [];
    };
    SyncReader.prototype.read = function(length, callback) {
      this._reads.push({
        length: Math.abs(length),
        // if length < 0 then at most this length
        allowLess: length < 0,
        func: callback
      });
    };
    SyncReader.prototype.process = function() {
      while (this._reads.length > 0 && this._buffer.length) {
        let read = this._reads[0];
        if (this._buffer.length && (this._buffer.length >= read.length || read.allowLess)) {
          this._reads.shift();
          let buf = this._buffer;
          this._buffer = buf.slice(read.length);
          read.func.call(this, buf.slice(0, read.length));
        } else {
          break;
        }
      }
      if (this._reads.length > 0) {
        throw new Error("There are some read requests waitng on finished stream");
      }
      if (this._buffer.length > 0) {
        throw new Error("unrecognised content at end of stream");
      }
    };
  }
});

// node_modules/pngjs/lib/filter-parse-sync.js
var require_filter_parse_sync = __commonJS({
  "node_modules/pngjs/lib/filter-parse-sync.js"(exports2) {
    "use strict";
    var SyncReader = require_sync_reader();
    var Filter = require_filter_parse();
    exports2.process = function(inBuffer, bitmapInfo) {
      let outBuffers = [];
      let reader = new SyncReader(inBuffer);
      let filter = new Filter(bitmapInfo, {
        read: reader.read.bind(reader),
        write: function(bufferPart) {
          outBuffers.push(bufferPart);
        },
        complete: function() {
        }
      });
      filter.start();
      reader.process();
      return Buffer.concat(outBuffers);
    };
  }
});

// node_modules/pngjs/lib/parser-sync.js
var require_parser_sync = __commonJS({
  "node_modules/pngjs/lib/parser-sync.js"(exports2, module2) {
    "use strict";
    var hasSyncZlib = true;
    var zlib = require("zlib");
    var inflateSync = require_sync_inflate();
    if (!zlib.deflateSync) {
      hasSyncZlib = false;
    }
    var SyncReader = require_sync_reader();
    var FilterSync = require_filter_parse_sync();
    var Parser = require_parser();
    var bitmapper = require_bitmapper();
    var formatNormaliser = require_format_normaliser();
    module2.exports = function(buffer, options) {
      if (!hasSyncZlib) {
        throw new Error(
          "To use the sync capability of this library in old node versions, please pin pngjs to v2.3.0"
        );
      }
      let err;
      function handleError(_err_) {
        err = _err_;
      }
      let metaData;
      function handleMetaData(_metaData_) {
        metaData = _metaData_;
      }
      function handleTransColor(transColor) {
        metaData.transColor = transColor;
      }
      function handlePalette(palette) {
        metaData.palette = palette;
      }
      function handleSimpleTransparency() {
        metaData.alpha = true;
      }
      let gamma;
      function handleGamma(_gamma_) {
        gamma = _gamma_;
      }
      let inflateDataList = [];
      function handleInflateData(inflatedData2) {
        inflateDataList.push(inflatedData2);
      }
      let reader = new SyncReader(buffer);
      let parser = new Parser(options, {
        read: reader.read.bind(reader),
        error: handleError,
        metadata: handleMetaData,
        gamma: handleGamma,
        palette: handlePalette,
        transColor: handleTransColor,
        inflateData: handleInflateData,
        simpleTransparency: handleSimpleTransparency
      });
      parser.start();
      reader.process();
      if (err) {
        throw err;
      }
      let inflateData = Buffer.concat(inflateDataList);
      inflateDataList.length = 0;
      let inflatedData;
      if (metaData.interlace) {
        inflatedData = zlib.inflateSync(inflateData);
      } else {
        let rowSize = (metaData.width * metaData.bpp * metaData.depth + 7 >> 3) + 1;
        let imageSize = rowSize * metaData.height;
        inflatedData = inflateSync(inflateData, {
          chunkSize: imageSize,
          maxLength: imageSize
        });
      }
      inflateData = null;
      if (!inflatedData || !inflatedData.length) {
        throw new Error("bad png - invalid inflate data response");
      }
      let unfilteredData = FilterSync.process(inflatedData, metaData);
      inflateData = null;
      let bitmapData = bitmapper.dataToBitMap(unfilteredData, metaData);
      unfilteredData = null;
      let normalisedBitmapData = formatNormaliser(
        bitmapData,
        metaData,
        options.skipRescale
      );
      metaData.data = normalisedBitmapData;
      metaData.gamma = gamma || 0;
      return metaData;
    };
  }
});

// node_modules/pngjs/lib/packer-sync.js
var require_packer_sync = __commonJS({
  "node_modules/pngjs/lib/packer-sync.js"(exports2, module2) {
    "use strict";
    var hasSyncZlib = true;
    var zlib = require("zlib");
    if (!zlib.deflateSync) {
      hasSyncZlib = false;
    }
    var constants = require_constants();
    var Packer = require_packer();
    module2.exports = function(metaData, opt) {
      if (!hasSyncZlib) {
        throw new Error(
          "To use the sync capability of this library in old node versions, please pin pngjs to v2.3.0"
        );
      }
      let options = opt || {};
      let packer = new Packer(options);
      let chunks = [];
      chunks.push(Buffer.from(constants.PNG_SIGNATURE));
      chunks.push(packer.packIHDR(metaData.width, metaData.height));
      if (metaData.gamma) {
        chunks.push(packer.packGAMA(metaData.gamma));
      }
      let filteredData = packer.filterData(
        metaData.data,
        metaData.width,
        metaData.height
      );
      let compressedData = zlib.deflateSync(
        filteredData,
        packer.getDeflateOptions()
      );
      filteredData = null;
      if (!compressedData || !compressedData.length) {
        throw new Error("bad png - invalid compressed data response");
      }
      chunks.push(packer.packIDAT(compressedData));
      chunks.push(packer.packIEND());
      return Buffer.concat(chunks);
    };
  }
});

// node_modules/pngjs/lib/png-sync.js
var require_png_sync = __commonJS({
  "node_modules/pngjs/lib/png-sync.js"(exports2) {
    "use strict";
    var parse = require_parser_sync();
    var pack = require_packer_sync();
    exports2.read = function(buffer, options) {
      return parse(buffer, options || {});
    };
    exports2.write = function(png, options) {
      return pack(png, options);
    };
  }
});

// node_modules/pngjs/lib/png.js
var require_png = __commonJS({
  "node_modules/pngjs/lib/png.js"(exports2) {
    "use strict";
    var util = require("util");
    var Stream = require("stream");
    var Parser = require_parser_async();
    var Packer = require_packer_async();
    var PNGSync = require_png_sync();
    var PNG2 = exports2.PNG = function(options) {
      Stream.call(this);
      options = options || {};
      this.width = options.width | 0;
      this.height = options.height | 0;
      this.data = this.width > 0 && this.height > 0 ? Buffer.alloc(4 * this.width * this.height) : null;
      if (options.fill && this.data) {
        this.data.fill(0);
      }
      this.gamma = 0;
      this.readable = this.writable = true;
      this._parser = new Parser(options);
      this._parser.on("error", this.emit.bind(this, "error"));
      this._parser.on("close", this._handleClose.bind(this));
      this._parser.on("metadata", this._metadata.bind(this));
      this._parser.on("gamma", this._gamma.bind(this));
      this._parser.on(
        "parsed",
        function(data) {
          this.data = data;
          this.emit("parsed", data);
        }.bind(this)
      );
      this._packer = new Packer(options);
      this._packer.on("data", this.emit.bind(this, "data"));
      this._packer.on("end", this.emit.bind(this, "end"));
      this._parser.on("close", this._handleClose.bind(this));
      this._packer.on("error", this.emit.bind(this, "error"));
    };
    util.inherits(PNG2, Stream);
    PNG2.sync = PNGSync;
    PNG2.prototype.pack = function() {
      if (!this.data || !this.data.length) {
        this.emit("error", "No data provided");
        return this;
      }
      process.nextTick(
        function() {
          this._packer.pack(this.data, this.width, this.height, this.gamma);
        }.bind(this)
      );
      return this;
    };
    PNG2.prototype.parse = function(data, callback) {
      if (callback) {
        let onParsed, onError;
        onParsed = function(parsedData) {
          this.removeListener("error", onError);
          this.data = parsedData;
          callback(null, this);
        }.bind(this);
        onError = function(err) {
          this.removeListener("parsed", onParsed);
          callback(err, null);
        }.bind(this);
        this.once("parsed", onParsed);
        this.once("error", onError);
      }
      this.end(data);
      return this;
    };
    PNG2.prototype.write = function(data) {
      this._parser.write(data);
      return true;
    };
    PNG2.prototype.end = function(data) {
      this._parser.end(data);
    };
    PNG2.prototype._metadata = function(metadata) {
      this.width = metadata.width;
      this.height = metadata.height;
      this.emit("metadata", metadata);
    };
    PNG2.prototype._gamma = function(gamma) {
      this.gamma = gamma;
    };
    PNG2.prototype._handleClose = function() {
      if (!this._parser.writable && !this._packer.readable) {
        this.emit("close");
      }
    };
    PNG2.bitblt = function(src, dst, srcX, srcY, width, height, deltaX, deltaY) {
      srcX |= 0;
      srcY |= 0;
      width |= 0;
      height |= 0;
      deltaX |= 0;
      deltaY |= 0;
      if (srcX > src.width || srcY > src.height || srcX + width > src.width || srcY + height > src.height) {
        throw new Error("bitblt reading outside image");
      }
      if (deltaX > dst.width || deltaY > dst.height || deltaX + width > dst.width || deltaY + height > dst.height) {
        throw new Error("bitblt writing outside image");
      }
      for (let y = 0; y < height; y++) {
        src.data.copy(
          dst.data,
          (deltaY + y) * dst.width + deltaX << 2,
          (srcY + y) * src.width + srcX << 2,
          (srcY + y) * src.width + srcX + width << 2
        );
      }
    };
    PNG2.prototype.bitblt = function(dst, srcX, srcY, width, height, deltaX, deltaY) {
      PNG2.bitblt(this, dst, srcX, srcY, width, height, deltaX, deltaY);
      return this;
    };
    PNG2.adjustGamma = function(src) {
      if (src.gamma) {
        for (let y = 0; y < src.height; y++) {
          for (let x = 0; x < src.width; x++) {
            let idx = src.width * y + x << 2;
            for (let i = 0; i < 3; i++) {
              let sample = src.data[idx + i] / 255;
              sample = Math.pow(sample, 1 / 2.2 / src.gamma);
              src.data[idx + i] = Math.round(sample * 255);
            }
          }
        }
        src.gamma = 0;
      }
    };
    PNG2.prototype.adjustGamma = function() {
      PNG2.adjustGamma(this);
    };
  }
});

// src/extension.ts
var extension_exports = {};
__export(extension_exports, {
  activate: () => activate,
  deactivate: () => deactivate
});
module.exports = __toCommonJS(extension_exports);
var vscode4 = __toESM(require("vscode"));

// src/constants.ts
var LAYOUT_FILE_DIR = ".pixel-agents";
var LAYOUT_FILE_NAME = "layout.json";
var CONFIG_FILE_NAME = "config.json";
var LAYOUT_FILE_POLL_INTERVAL_MS = 2e3;
var LAYOUT_REVISION_KEY = "layoutRevision";
var GLOBAL_KEY_SOUND_ENABLED = "pixel-agents.soundEnabled";
var GLOBAL_KEY_LAST_SEEN_VERSION = "pixel-agents.lastSeenVersion";
var GLOBAL_KEY_ALWAYS_SHOW_LABELS = "pixel-agents.alwaysShowLabels";
var GLOBAL_KEY_WATCH_ALL_SESSIONS = "pixel-agents.watchAllSessions";
var GLOBAL_KEY_HOOKS_ENABLED = "pixel-agents.hooksEnabled";
var GLOBAL_KEY_HOOKS_INFO_SHOWN = "pixel-agents.hooksInfoShown";
var VIEW_ID = "pixel-agents.panelView";
var COMMAND_SHOW_PANEL = "pixel-agents.showPanel";
var COMMAND_EXPORT_DEFAULT_LAYOUT = "pixel-agents.exportDefaultLayout";
var WORKSPACE_KEY_AGENTS = "pixel-agents.agents";
var WORKSPACE_KEY_AGENT_SEATS = "pixel-agents.agentSeats";
var WORKSPACE_KEY_LAYOUT = "pixel-agents.layout";
var TERMINAL_NAME_PREFIX = "Claude Code";

// src/PixelAgentsViewProvider.ts
var fs10 = __toESM(require("fs"));
var os9 = __toESM(require("os"));
var path12 = __toESM(require("path"));
var vscode3 = __toESM(require("vscode"));

// server/src/hookEventHandler.ts
var path = __toESM(require("path"));

// server/src/providers/hook/claude/constants.ts
var CLAUDE_HOOK_SCRIPT_NAME = "claude-hook.js";
var CLAUDE_HOOK_EVENTS = [
  "SessionStart",
  "SessionEnd",
  "Stop",
  "PermissionRequest",
  "Notification",
  "UserPromptSubmit",
  "PreToolUse",
  "PostToolUse",
  "PostToolUseFailure",
  "SubagentStart",
  "SubagentStop",
  "TeammateIdle",
  "TaskCreated",
  "TaskCompleted"
];

// server/src/constants.ts
var JSONL_POLL_INTERVAL_MS = 1e3;
var FILE_WATCHER_POLL_INTERVAL_MS = 500;
var PROJECT_SCAN_INTERVAL_MS = 1e3;
var TOOL_DONE_DELAY_MS = 300;
var PERMISSION_TIMER_DELAY_MS = 7e3;
var TEXT_IDLE_DELAY_MS = 5e3;
var CLEAR_IDLE_THRESHOLD_MS = 2e3;
var EXTERNAL_SCAN_INTERVAL_MS = 3e3;
var EXTERNAL_ACTIVE_THRESHOLD_MS = 12e4;
var EXTERNAL_STALE_CHECK_INTERVAL_MS = 3e4;
var DISMISSED_COOLDOWN_MS = 18e4;
var GLOBAL_SCAN_ACTIVE_MIN_SIZE = 3072;
var GLOBAL_SCAN_ACTIVE_MAX_AGE_MS = 6e5;
var BASH_COMMAND_DISPLAY_MAX_LENGTH = 30;
var TASK_DESCRIPTION_DISPLAY_MAX_LENGTH = 40;
var SERVER_JSON_DIR = ".pixel-agents";
var SERVER_JSON_NAME = "server.json";
var HOOK_SCRIPTS_DIR = ".pixel-agents/hooks";
var HOOK_API_PREFIX = "/api/hooks";
var HOOK_EVENT_BUFFER_MS = 5e3;
var SESSION_END_GRACE_MS = 2e3;
var MAX_HOOK_BODY_SIZE = 65536;

// src/timerManager.ts
function clearAgentActivity(agent, agentId, permissionTimers, webview) {
  if (!agent) return;
  if (agent.backgroundAgentToolIds.size > 0) {
    for (const toolId of agent.activeToolIds) {
      if (agent.backgroundAgentToolIds.has(toolId)) continue;
      agent.activeToolIds.delete(toolId);
      agent.activeToolStatuses.delete(toolId);
      const toolName = agent.activeToolNames.get(toolId);
      agent.activeToolNames.delete(toolId);
      if (toolName === "Task" || toolName === "Agent") {
        agent.activeSubagentToolIds.delete(toolId);
        agent.activeSubagentToolNames.delete(toolId);
      }
    }
  } else {
    agent.activeToolIds.clear();
    agent.activeToolStatuses.clear();
    agent.activeToolNames.clear();
    agent.activeSubagentToolIds.clear();
    agent.activeSubagentToolNames.clear();
  }
  agent.isWaiting = false;
  agent.permissionSent = false;
  cancelPermissionTimer(agentId, permissionTimers);
  webview?.postMessage({ type: "agentToolsClear", id: agentId });
  for (const toolId of agent.backgroundAgentToolIds) {
    const status = agent.activeToolStatuses.get(toolId);
    if (status) {
      webview?.postMessage({
        type: "agentToolStart",
        id: agentId,
        toolId,
        status
      });
    }
  }
  webview?.postMessage({ type: "agentStatus", id: agentId, status: "active" });
}
function cancelWaitingTimer(agentId, waitingTimers) {
  const timer = waitingTimers.get(agentId);
  if (timer) {
    clearTimeout(timer);
    waitingTimers.delete(agentId);
  }
}
function startWaitingTimer(agentId, delayMs, agents, waitingTimers, webview) {
  cancelWaitingTimer(agentId, waitingTimers);
  const timer = setTimeout(() => {
    waitingTimers.delete(agentId);
    const agent = agents.get(agentId);
    if (agent) {
      agent.isWaiting = true;
    }
    webview?.postMessage({
      type: "agentStatus",
      id: agentId,
      status: "waiting"
    });
  }, delayMs);
  waitingTimers.set(agentId, timer);
}
function cancelPermissionTimer(agentId, permissionTimers) {
  const timer = permissionTimers.get(agentId);
  if (timer) {
    clearTimeout(timer);
    permissionTimers.delete(agentId);
  }
}
function startPermissionTimer(agentId, agents, permissionTimers, permissionExemptTools, webview) {
  cancelPermissionTimer(agentId, permissionTimers);
  const timer = setTimeout(() => {
    permissionTimers.delete(agentId);
    const agent = agents.get(agentId);
    if (!agent) return;
    let hasNonExempt = false;
    for (const toolId of agent.activeToolIds) {
      const toolName = agent.activeToolNames.get(toolId);
      if (!permissionExemptTools.has(toolName || "")) {
        hasNonExempt = true;
        break;
      }
    }
    const stuckSubagentParentToolIds = [];
    for (const [parentToolId, subToolNames] of agent.activeSubagentToolNames) {
      for (const [, toolName] of subToolNames) {
        if (!permissionExemptTools.has(toolName)) {
          stuckSubagentParentToolIds.push(parentToolId);
          hasNonExempt = true;
          break;
        }
      }
    }
    if (hasNonExempt) {
      agent.permissionSent = true;
      console.log(`[Pixel Agents] Timer: Agent ${agentId} - possible permission wait detected`);
      webview?.postMessage({
        type: "agentToolPermission",
        id: agentId
      });
      for (const parentToolId of stuckSubagentParentToolIds) {
        webview?.postMessage({
          type: "subagentToolPermission",
          id: agentId,
          parentToolId
        });
      }
    }
  }, PERMISSION_TIMER_DELAY_MS);
  permissionTimers.set(agentId, timer);
}

// server/src/teamUtils.ts
function isInlineTeammateOf(agent, leadId) {
  return agent.leadAgentId === leadId && !agent.teamUsesTmux;
}
function getInlineTeammates(leadId, agents) {
  const out = [];
  for (const [id, a] of agents) {
    if (isInlineTeammateOf(a, leadId)) out.push([id, a]);
  }
  return out;
}
function hasInlineTeammates(leadId, agents) {
  for (const a of agents.values()) {
    if (isInlineTeammateOf(a, leadId)) return true;
  }
  return false;
}

// server/src/hookEventHandler.ts
var debug = process.env.PIXEL_AGENTS_DEBUG !== "0";
var HookEventHandler = class {
  constructor(agents, waitingTimers, permissionTimers, getWebview, provider, watchAllSessionsRef) {
    this.agents = agents;
    this.waitingTimers = waitingTimers;
    this.permissionTimers = permissionTimers;
    this.getWebview = getWebview;
    this.provider = provider;
    this.watchAllSessionsRef = watchAllSessionsRef;
  }
  agents;
  waitingTimers;
  permissionTimers;
  getWebview;
  provider;
  watchAllSessionsRef;
  sessionToAgentId = /* @__PURE__ */ new Map();
  bufferedEvents = [];
  bufferTimer = null;
  lifecycleCallbacks = {};
  /** Pending external sessions waiting for a confirmation event (Stop, Notification, etc.). */
  pendingExternalSessions = /* @__PURE__ */ new Map();
  /** Merged set of tool names that spawn subagents (teammates + within-turn subagents
   *  when a team provider is attached, or the base HookProvider set otherwise). */
  getSubagentToolSet() {
    if (this.provider.team) {
      return /* @__PURE__ */ new Set([
        ...this.provider.team.teammateSpawnTools,
        ...this.provider.team.withinTurnSubagentTools
      ]);
    }
    return this.provider.subagentToolNames;
  }
  /** Check if a session is tracked (in workspace project dir, or Watch All Sessions ON). */
  isTrackedSession(transcriptPath, cwd) {
    if (this.watchAllSessionsRef?.current) return true;
    const projectDir = transcriptPath ? path.dirname(transcriptPath) : cwd;
    if (!projectDir) return false;
    return [...this.agents.values()].some(
      (a) => path.resolve(a.projectDir).toLowerCase() === path.resolve(projectDir).toLowerCase()
    );
  }
  /** Set callbacks for session lifecycle events (SessionStart/SessionEnd). */
  setLifecycleCallbacks(callbacks) {
    this.lifecycleCallbacks = callbacks;
  }
  /** Register an agent for hook event routing. Flushes any buffered events for this session. */
  registerAgent(sessionId, agentId) {
    this.sessionToAgentId.set(sessionId, agentId);
    this.flushBufferedEvents(sessionId);
  }
  /** Remove an agent's session mapping (called on agent removal/terminal close). */
  unregisterAgent(sessionId) {
    this.sessionToAgentId.delete(sessionId);
  }
  /**
   * Process an incoming hook event. Looks up the agent by session_id,
   * falls back to auto-discovery scan, or buffers if agent not yet registered.
   * @param providerId - Provider that sent the event ('claude', 'codex', etc.)
   * @param event - The hook event payload from the CLI tool
   */
  handleEvent(_providerId, event) {
    const normalized = this.provider.normalizeHookEvent(event);
    if (!normalized) return;
    const normEvent = normalized.event;
    const eventName = event.hook_event_name;
    if (normEvent.kind === "sessionStart") {
      const sid = event.session_id.slice(0, 8);
      const source = normEvent.source ?? "unknown";
      const transcriptPath = event.transcript_path;
      const cwd = event.cwd;
      const tracked = this.isTrackedSession(transcriptPath, cwd);
      if (debug && tracked)
        console.log(`[Pixel Agents] Hook: SessionStart(source=${source}, session=${sid}...)`);
      const existingAgentId = this.sessionToAgentId.get(event.session_id);
      if (existingAgentId !== void 0) {
        const agent2 = this.agents.get(existingAgentId);
        if (agent2) {
          agent2.hookDelivered = true;
        }
        if (debug)
          console.log(
            `[Pixel Agents] Hook: Agent ${existingAgentId} - SessionStart(source=${source}) known`
          );
        return;
      }
      for (const [id, agent2] of this.agents) {
        if (agent2.sessionId === event.session_id) {
          this.registerAgent(agent2.sessionId, id);
          agent2.hookDelivered = true;
          if (debug)
            console.log(
              `[Pixel Agents] Hook: Agent ${id} - SessionStart(source=${source}) auto-discovered`
            );
          return;
        }
      }
      if (normEvent.source === "clear" || normEvent.source === "resume") {
        const projectDir = transcriptPath ? path.dirname(transcriptPath) : cwd;
        if (projectDir) {
          for (const [id, agent2] of this.agents) {
            const isMatch = agent2.pendingClear && path.resolve(agent2.projectDir).toLowerCase() === path.resolve(projectDir).toLowerCase();
            if (isMatch) {
              agent2.pendingClear = false;
              console.log(
                `[Pixel Agents] Hook: Agent ${id} - /${normEvent.source} detected, reassigning to ${event.session_id}`
              );
              this.sessionToAgentId.delete(agent2.sessionId);
              this.registerAgent(event.session_id, id);
              this.lifecycleCallbacks.onSessionClear?.(id, event.session_id, transcriptPath);
              return;
            }
          }
        }
      }
      if (transcriptPath || cwd) {
        if (normEvent.source === "resume" && transcriptPath) {
          this.lifecycleCallbacks.onSessionResume?.(transcriptPath);
        }
        if (debug && tracked)
          console.log(
            `[Pixel Agents] Hook: SessionStart(source=${source}) -> pending external session ${sid}..., awaiting confirmation`
          );
        this.pendingExternalSessions.set(event.session_id, {
          sessionId: event.session_id,
          transcriptPath,
          cwd: cwd ?? ""
        });
      } else {
        if (debug && tracked)
          console.log(
            `[Pixel Agents] Hook: SessionStart -> unknown session ${sid}..., no transcript_path`
          );
      }
      return;
    }
    if (normEvent.kind === "sessionEnd" && this.pendingExternalSessions.has(event.session_id)) {
      this.pendingExternalSessions.delete(event.session_id);
      if (debug)
        console.log(
          `[Pixel Agents] Hook: SessionEnd discarded pending external session ${event.session_id.slice(0, 8)}...`
        );
      return;
    }
    if (this.pendingExternalSessions.has(event.session_id)) {
      const pending = this.pendingExternalSessions.get(event.session_id);
      this.pendingExternalSessions.delete(event.session_id);
      if (debug)
        console.log(
          `[Pixel Agents] Hook: ${eventName} confirmed external session ${event.session_id.slice(0, 8)}..., creating agent`
        );
      this.lifecycleCallbacks.onExternalSessionDetected?.(
        pending.sessionId,
        pending.transcriptPath,
        pending.cwd
      );
      this.handleEvent(_providerId, event);
      return;
    }
    let agentId = this.sessionToAgentId.get(event.session_id);
    if (agentId === void 0) {
      for (const [id, agent2] of this.agents) {
        if (agent2.sessionId === event.session_id) {
          this.registerAgent(agent2.sessionId, id);
          agentId = id;
          break;
        }
      }
    }
    if (agentId === void 0) {
      const isPending = this.pendingExternalSessions.has(event.session_id);
      const hasBuffered = this.bufferedEvents.some((b) => b.event.session_id === event.session_id);
      const hasUnregisteredAgents = [...this.agents.values()].some(
        (a) => a.sessionId && !this.sessionToAgentId.has(a.sessionId)
      );
      if (isPending || hasBuffered || hasUnregisteredAgents) {
        if (debug)
          console.log(
            `[Pixel Agents] Hook: ${eventName} - unknown session ${event.session_id.slice(0, 8)}..., buffering`
          );
        this.bufferEvent(_providerId, event);
      }
      return;
    }
    const agent = this.agents.get(agentId);
    if (!agent) return;
    agent.hookDelivered = true;
    if (debug)
      console.log(
        `[Pixel Agents] Hook: Agent ${agentId} - ${eventName} (session=${event.session_id.slice(0, 8)}...)`
      );
    const webview = this.getWebview();
    switch (normEvent.kind) {
      case "sessionEnd":
        return this.handleSessionEnd(normEvent, agent, agentId, webview);
      case "toolStart":
        return this.handlePreToolUse(normEvent, agent, agentId, webview);
      case "toolEnd":
        return this.handlePostToolUse(agent, agentId, webview);
      case "subagentStart":
        return this.provider.team ? this.handleSubagentStart(event, agent, agentId, webview) : void 0;
      case "subagentEnd":
        return this.provider.team ? this.handleSubagentStop(agent, agentId, webview) : void 0;
      case "permissionRequest":
        return this.handlePermissionRequest(agent, agentId, webview);
      case "turnEnd":
        return this.handleStop(agent, agentId, webview);
      case "subagentTurnEnd":
        if (!this.provider.team) return;
        if (eventName === "TaskCompleted") {
          return this.handleTaskCompleted(event, agentId);
        }
        return this.handleTeammateIdle(event, agent, agentId, webview);
      case "userTurn":
      case "progress":
        return;
    }
  }
  /**
   * Handle SessionEnd: /clear marks pendingClear (SessionStart follows),
   * exit/logout marks agent waiting or triggers cleanup.
   */
  handleSessionEnd(normEvent, agent, agentId, webview) {
    const reason = normEvent.reason;
    if (debug)
      console.log(
        `[Pixel Agents] Hook: Agent ${agentId} - SessionEnd(reason=${reason ?? "unknown"})`
      );
    const expectsFollowUp = reason === "clear" || reason === "resume";
    if (expectsFollowUp) {
      agent.pendingClear = true;
      this.markAgentWaiting(agent, agentId, webview);
      if (debug)
        console.log(
          `[Pixel Agents] Hook: Agent ${agentId} - SessionEnd(reason=${reason}), awaiting possible SessionStart`
        );
      setTimeout(() => {
        if (agent.pendingClear) {
          agent.pendingClear = false;
          this.lifecycleCallbacks.onSessionEnd?.(agentId, reason);
        }
      }, SESSION_END_GRACE_MS);
    } else {
      this.markAgentWaiting(agent, agentId, webview);
      this.lifecycleCallbacks.onSessionEnd?.(agentId, reason ?? "unknown");
    }
  }
  /**
   * Handle PreToolUse: instantly mark agent as active (cancel waiting state).
   * JSONL still handles detailed tool tracking (toolId, status text, webview messages).
   * This just ensures the character starts animating without waiting for the 500ms JSONL poll.
   */
  handlePreToolUse(normEvent, agent, agentId, webview) {
    const toolName = normEvent.toolName;
    const toolInput = normEvent.input ?? {};
    const status = this.provider.formatToolStatus(toolName, toolInput);
    const hookToolId = `hook-${Date.now()}`;
    agent.currentHookToolId = hookToolId;
    agent.currentHookToolName = toolName;
    agent.currentHookIsTeammateSpawn = this.provider.team?.isTeammateSpawnCall(toolName, toolInput) ?? false;
    if (hasInlineTeammates(agentId, this.agents)) return;
    cancelWaitingTimer(agentId, this.waitingTimers);
    agent.isWaiting = false;
    agent.permissionSent = false;
    agent.hadToolsInTurn = true;
    if (toolName !== "Task" && toolName !== "Agent") {
      webview?.postMessage({
        type: "agentToolStart",
        id: agentId,
        toolId: hookToolId,
        status,
        toolName
      });
    }
    webview?.postMessage({
      type: "agentStatus",
      id: agentId,
      status: "active"
    });
  }
  /**
   * Handle PostToolUse: no action needed. JSONL handles tool_result processing.
   * Stop hook handles the idle transition. This is here for completeness and
   * to serve as a confirmation event for pending external sessions.
   */
  handlePostToolUse(agent, agentId, webview) {
    if (agent.currentHookToolId) {
      if (!hasInlineTeammates(agentId, this.agents)) {
        webview?.postMessage({
          type: "agentToolDone",
          id: agentId,
          toolId: agent.currentHookToolId
        });
      }
      agent.currentHookToolId = void 0;
      agent.currentHookToolName = void 0;
    }
  }
  // NOTE: PostToolUseFailure used to have its own handler. The behavior was identical
  // to PostToolUse (emit agentToolDone, clear currentHookToolId). Both now normalize to
  // the 'toolEnd' AgentEvent kind and share handlePostToolUse.
  /**
   * Handle SubagentStart: notify webview that a sub-agent is spawning.
   *
   * For Agent Teams teammates (Agent tool with run_in_background), triggers
   * teammate discovery via lifecycle callback -- teammates become independent
   * agents with their own JSONL file watching.
   *
   * For old-style Task/Agent subagents (inline, no run_in_background), creates
   * the child character immediately via hooks without waiting for JSONL polling.
   */
  handleSubagentStart(event, agent, agentId, webview) {
    const agentType = this.provider.team?.extractTeammateNameFromEvent(event) ?? "unknown";
    if (this.provider.team && agent.currentHookIsTeammateSpawn === true && agent.teamName) {
      if (debug)
        console.log(
          `[Pixel Agents] Hook: Agent ${agentId} - SubagentStart: teammate "${agentType}" detected, triggering discovery`
        );
      this.lifecycleCallbacks.onTeammateDetected?.(agentId, event.session_id, agentType);
      return;
    }
    const parentTools = this.getSubagentToolSet();
    let parentToolId;
    for (const [toolId, toolName] of agent.activeToolNames) {
      if (parentTools.has(toolName)) {
        parentToolId = toolId;
        break;
      }
    }
    if (!parentToolId) return;
    const subToolId = `hook-sub-${agentType}-${Date.now()}`;
    const status = `Subtask: ${agentType}`;
    let subTools = agent.activeSubagentToolIds.get(parentToolId);
    if (!subTools) {
      subTools = /* @__PURE__ */ new Set();
      agent.activeSubagentToolIds.set(parentToolId, subTools);
    }
    subTools.add(subToolId);
    let subNames = agent.activeSubagentToolNames.get(parentToolId);
    if (!subNames) {
      subNames = /* @__PURE__ */ new Map();
      agent.activeSubagentToolNames.set(parentToolId, subNames);
    }
    subNames.set(subToolId, agentType);
    webview?.postMessage({
      type: "subagentToolStart",
      id: agentId,
      parentToolId,
      toolId: subToolId,
      status
    });
  }
  /**
   * Handle SubagentStop: notify webview that a sub-agent finished.
   *
   * For Agent Teams teammates: marks all teammate agents as waiting (they're
   * independent agents, not sub-agent characters to destroy).
   *
   * For old-style Task subagents: removes the child character from the office.
   */
  handleSubagentStop(agent, agentId, webview) {
    const inlineTeammates = getInlineTeammates(agentId, this.agents);
    if (inlineTeammates.length > 0) {
      if (debug)
        console.log(
          `[Pixel Agents] Hook: Agent ${agentId} - SubagentStop: marking inline teammates as waiting`
        );
      for (const [id, a] of inlineTeammates) {
        this.markAgentWaiting(a, id, webview);
      }
      return;
    }
    const subagentParentTools = this.getSubagentToolSet();
    let parentToolId;
    for (const [toolId, toolName] of agent.activeToolNames) {
      if (subagentParentTools.has(toolName) && agent.activeSubagentToolIds.has(toolId)) {
        parentToolId = toolId;
        break;
      }
    }
    if (!parentToolId) return;
    agent.activeSubagentToolIds.delete(parentToolId);
    agent.activeSubagentToolNames.delete(parentToolId);
    webview?.postMessage({
      type: "subagentClear",
      id: agentId,
      parentToolId
    });
  }
  /** Handle PermissionRequest: cancel heuristic timer, show permission bubble on agent + sub-agents. */
  handlePermissionRequest(agent, agentId, webview) {
    const inlineTeammates = getInlineTeammates(agentId, this.agents);
    if (inlineTeammates.length > 0) {
      for (const [id, a] of inlineTeammates) {
        cancelPermissionTimer(id, this.permissionTimers);
        a.permissionSent = true;
        webview?.postMessage({ type: "agentToolPermission", id });
      }
      return;
    }
    cancelPermissionTimer(agentId, this.permissionTimers);
    agent.permissionSent = true;
    webview?.postMessage({
      type: "agentToolPermission",
      id: agentId
    });
    for (const parentToolId of agent.activeSubagentToolNames.keys()) {
      webview?.postMessage({
        type: "subagentToolPermission",
        id: agentId,
        parentToolId
      });
    }
  }
  /** Handle Stop: Claude finished responding, mark agent as waiting. */
  handleStop(agent, agentId, webview) {
    this.markAgentWaiting(agent, agentId, webview);
  }
  /**
   * Handle TeammateIdle: teammate signaled it's idle and available for work.
   * Routes to the specific teammate if identifiable by agent_type, otherwise
   * marks all inline teammates of this lead as waiting.
   * Fallback: if the agent has no inline teammates, mark the agent itself.
   */
  handleTeammateIdle(event, agent, agentId, webview) {
    const agentType = this.provider.team?.extractTeammateNameFromEvent(event);
    const inlineTeammates = getInlineTeammates(agentId, this.agents);
    if (inlineTeammates.length === 0) {
      this.markAgentWaiting(agent, agentId, webview);
      return;
    }
    if (agentType) {
      const match = inlineTeammates.find(([, a]) => a.agentName === agentType);
      if (match) {
        const [id, a] = match;
        if (debug)
          console.log(`[Pixel Agents] Hook: TeammateIdle "${agentType}" -> teammate Agent ${id}`);
        this.markAgentWaiting(a, id, webview);
        return;
      }
    }
    if (debug)
      console.log(
        `[Pixel Agents] Hook: TeammateIdle (no agent_type match) -> marking ${inlineTeammates.length} teammate(s) waiting`
      );
    for (const [id, a] of inlineTeammates) {
      this.markAgentWaiting(a, id, webview);
    }
  }
  /**
   * Handle TaskCompleted: a teammate marked its task done.
   * Routes to the specific teammate when identifiable, marking it waiting instantly.
   */
  handleTaskCompleted(event, agentId) {
    const subject = event.subject ?? "";
    const agentType = this.provider.team?.extractTeammateNameFromEvent(event);
    if (debug)
      console.log(
        `[Pixel Agents] Hook: Agent ${agentId} - TaskCompleted: ${subject}${agentType ? ` (agent_type=${agentType})` : ""}`
      );
    const inlineTeammates = getInlineTeammates(agentId, this.agents);
    if (inlineTeammates.length === 0) return;
    const webview = this.getWebview();
    if (agentType) {
      const match = inlineTeammates.find(([, a]) => a.agentName === agentType);
      if (match) {
        const [id, a] = match;
        this.markAgentWaiting(a, id, webview);
        return;
      }
    }
    for (const [id, a] of inlineTeammates) {
      this.markAgentWaiting(a, id, webview);
    }
  }
  /**
   * Transition agent to waiting state. Clears foreground tools (preserves background
   * agents), cancels timers, and notifies the webview. Same logic as the turn_duration
   * handler in transcriptParser.ts.
   */
  markAgentWaiting(agent, agentId, webview) {
    cancelWaitingTimer(agentId, this.waitingTimers);
    cancelPermissionTimer(agentId, this.permissionTimers);
    const parentTools = this.getSubagentToolSet();
    for (const toolId of [...agent.activeToolIds]) {
      if (agent.backgroundAgentToolIds.has(toolId)) continue;
      agent.activeToolIds.delete(toolId);
      agent.activeToolStatuses.delete(toolId);
      const toolName = agent.activeToolNames.get(toolId);
      agent.activeToolNames.delete(toolId);
      if (toolName && parentTools.has(toolName)) {
        agent.activeSubagentToolIds.delete(toolId);
        agent.activeSubagentToolNames.delete(toolId);
      }
    }
    webview?.postMessage({ type: "agentToolsClear", id: agentId });
    for (const toolId of agent.backgroundAgentToolIds) {
      const status = agent.activeToolStatuses.get(toolId);
      if (status) {
        webview?.postMessage({
          type: "agentToolStart",
          id: agentId,
          toolId,
          status
        });
      }
    }
    agent.isWaiting = true;
    agent.permissionSent = false;
    agent.hadToolsInTurn = false;
    webview?.postMessage({
      type: "agentStatus",
      id: agentId,
      status: "waiting"
    });
  }
  /** Buffer an event for later delivery when the agent registers. */
  bufferEvent(providerId, event) {
    this.bufferedEvents.push({ providerId, event, timestamp: Date.now() });
    if (!this.bufferTimer) {
      this.bufferTimer = setInterval(() => {
        this.pruneExpiredBufferedEvents();
      }, HOOK_EVENT_BUFFER_MS);
    }
  }
  /** Deliver all buffered events for a session that just registered. */
  flushBufferedEvents(sessionId) {
    const toFlush = this.bufferedEvents.filter((b) => b.event.session_id === sessionId);
    this.bufferedEvents = this.bufferedEvents.filter((b) => b.event.session_id !== sessionId);
    if (debug && toFlush.length > 0) {
      if (debug)
        console.log(
          `[Pixel Agents] Hook: flushing ${toFlush.length} buffered event(s) for session ${sessionId.slice(0, 8)}...`
        );
    }
    for (const { providerId, event } of toFlush) {
      this.handleEvent(providerId, event);
    }
    this.cleanupBufferTimer();
  }
  /** Remove buffered events older than HOOK_EVENT_BUFFER_MS. */
  pruneExpiredBufferedEvents() {
    const cutoff = Date.now() - HOOK_EVENT_BUFFER_MS;
    this.bufferedEvents = this.bufferedEvents.filter((b) => b.timestamp > cutoff);
    this.cleanupBufferTimer();
  }
  /** Stop the prune interval when no buffered events remain. */
  cleanupBufferTimer() {
    if (this.bufferedEvents.length === 0 && this.bufferTimer) {
      clearInterval(this.bufferTimer);
      this.bufferTimer = null;
    }
  }
  /** Clean up timers and maps. Called when the extension disposes. */
  dispose() {
    if (this.bufferTimer) {
      clearInterval(this.bufferTimer);
      this.bufferTimer = null;
    }
    this.sessionToAgentId.clear();
    this.bufferedEvents = [];
    this.pendingExternalSessions.clear();
  }
};

// server/src/providers/hook/claude/claudeHookInstaller.ts
var fs = __toESM(require("fs"));
var os = __toESM(require("os"));
var path2 = __toESM(require("path"));
var HOOK_SCRIPT_MARKER = CLAUDE_HOOK_SCRIPT_NAME;
function getClaudeSettingsPath() {
  return path2.join(os.homedir(), ".claude", "settings.json");
}
function getHookScriptPath() {
  return path2.join(os.homedir(), HOOK_SCRIPTS_DIR, CLAUDE_HOOK_SCRIPT_NAME);
}
function readClaudeSettings() {
  const settingsPath = getClaudeSettingsPath();
  try {
    if (fs.existsSync(settingsPath)) {
      return JSON.parse(fs.readFileSync(settingsPath, "utf-8"));
    }
  } catch (e) {
    console.error(`[Pixel Agents] Failed to read Claude settings: ${e}`);
  }
  return {};
}
function writeClaudeSettings(settings) {
  const settingsPath = getClaudeSettingsPath();
  const dir = path2.dirname(settingsPath);
  try {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const tmpPath = settingsPath + ".pixel-agents-tmp";
    fs.writeFileSync(tmpPath, JSON.stringify(settings, null, 2), "utf-8");
    fs.renameSync(tmpPath, settingsPath);
  } catch (e) {
    console.error(`[Pixel Agents] Failed to write Claude settings: ${e}`);
  }
}
var LEGACY_HOOK_MARKER = "pixel-agents-hook.js";
function isOurHookEntry(entry) {
  return entry.hooks.some(
    (h) => h.command.includes(HOOK_SCRIPT_MARKER) || h.command.includes(LEGACY_HOOK_MARKER)
  );
}
function makeHookCommand() {
  const scriptPath = getHookScriptPath();
  return `node "${scriptPath}"`;
}
function makeHookEntry() {
  return {
    matcher: "",
    hooks: [
      {
        type: "command",
        command: makeHookCommand(),
        timeout: 5
      }
    ]
  };
}
function areHooksInstalled() {
  const settings = readClaudeSettings();
  if (!settings.hooks) return false;
  const events = CLAUDE_HOOK_EVENTS;
  return events.every((event) => {
    const entries = settings.hooks?.[event];
    return Array.isArray(entries) && entries.some(isOurHookEntry);
  });
}
function installHooks() {
  const settings = readClaudeSettings();
  if (!settings.hooks) {
    settings.hooks = {};
  }
  const events = CLAUDE_HOOK_EVENTS;
  let changed = false;
  for (const event of events) {
    if (!Array.isArray(settings.hooks[event])) {
      settings.hooks[event] = [];
    }
    const entries = settings.hooks[event];
    const filtered = entries.filter((e) => !isOurHookEntry(e));
    filtered.push(makeHookEntry());
    if (JSON.stringify(filtered) !== JSON.stringify(entries)) {
      settings.hooks[event] = filtered;
      changed = true;
    }
  }
  if (changed) {
    writeClaudeSettings(settings);
    console.log("[Pixel Agents] Hooks installed in ~/.claude/settings.json");
  }
}
function uninstallHooks() {
  const settings = readClaudeSettings();
  if (!settings.hooks) return;
  let changed = false;
  for (const event of Object.keys(settings.hooks)) {
    const entries = settings.hooks[event];
    if (!Array.isArray(entries)) continue;
    const filtered = entries.filter((e) => !isOurHookEntry(e));
    if (filtered.length !== entries.length) {
      settings.hooks[event] = filtered;
      changed = true;
    }
    if (settings.hooks[event].length === 0) {
      delete settings.hooks[event];
    }
  }
  if (Object.keys(settings.hooks).length === 0) {
    delete settings.hooks;
  }
  if (changed) {
    writeClaudeSettings(settings);
    console.log("[Pixel Agents] Hooks removed from ~/.claude/settings.json");
  }
}
function copyHookScript(extensionPath) {
  const src = path2.join(extensionPath, "dist", "hooks", CLAUDE_HOOK_SCRIPT_NAME);
  const dst = getHookScriptPath();
  const dstDir = path2.dirname(dst);
  try {
    if (!fs.existsSync(dstDir)) {
      fs.mkdirSync(dstDir, { recursive: true, mode: 448 });
    }
    if (!fs.existsSync(src)) {
      console.warn(`[Pixel Agents] Hook script not found at ${src}`);
      return;
    }
    fs.copyFileSync(src, dst);
    fs.chmodSync(dst, 448);
    console.log(`[Pixel Agents] Hook script installed at ${dst}`);
  } catch (e) {
    console.error(`[Pixel Agents] Failed to copy hook script: ${e}`);
  }
}

// server/src/providers/hook/claude/claude.ts
var fs3 = __toESM(require("fs"));
var os3 = __toESM(require("os"));
var path4 = __toESM(require("path"));

// server/src/providers/hook/claude/claudeTeamProvider.ts
var fs2 = __toESM(require("fs"));
var os2 = __toESM(require("os"));
var path3 = __toESM(require("path"));
var claudeTeamProvider = {
  providerId: "claude",
  teammateSpawnTools: /* @__PURE__ */ new Set(["Agent"]),
  withinTurnSubagentTools: /* @__PURE__ */ new Set(["Task"]),
  isTeammateSpawnCall(toolName, toolInput) {
    return toolName === "Agent" && toolInput.run_in_background === true;
  },
  extractTeammateNameFromEvent(event) {
    const value = event.agent_type;
    return typeof value === "string" ? value : void 0;
  },
  resolveTeammateMetadataPath(teammateJsonlFile) {
    return teammateJsonlFile.replace(/\.jsonl$/, ".meta.json");
  },
  parseTeammateMetadata(metadataContents) {
    try {
      const data = JSON.parse(metadataContents);
      return typeof data.agentType === "string" ? data.agentType : null;
    } catch {
      return null;
    }
  },
  resolveTeammateJsonlDir(projectDir, leadSessionId) {
    return path3.join(projectDir, leadSessionId, "subagents");
  },
  getTeamMembers(teamName) {
    const configPath = path3.join(os2.homedir(), ".claude", "teams", teamName, "config.json");
    let raw;
    try {
      raw = fs2.readFileSync(configPath, "utf-8");
    } catch {
      return null;
    }
    try {
      const data = JSON.parse(raw);
      if (!Array.isArray(data.members)) return null;
      const names = /* @__PURE__ */ new Set();
      for (const m of data.members) {
        if (m && typeof m.name === "string") names.add(m.name);
      }
      return names;
    } catch {
      return null;
    }
  },
  extractTeamMetadataFromRecord(record) {
    const teamName = record.teamName;
    if (typeof teamName !== "string") return null;
    const agentName = record.agentName;
    return {
      teamName,
      agentName: typeof agentName === "string" ? agentName : void 0
    };
  }
};

// server/src/providers/hook/claude/claude.ts
function formatToolStatus(toolName, input) {
  const inp = input ?? {};
  const base = (p) => typeof p === "string" ? path4.basename(p) : "";
  switch (toolName) {
    case "Read":
      return `Reading ${base(inp.file_path)}`;
    case "Edit":
      return `Editing ${base(inp.file_path)}`;
    case "Write":
      return `Writing ${base(inp.file_path)}`;
    case "Bash": {
      const cmd = inp.command || "";
      return `Running: ${cmd.length > BASH_COMMAND_DISPLAY_MAX_LENGTH ? cmd.slice(0, BASH_COMMAND_DISPLAY_MAX_LENGTH) + "\u2026" : cmd}`;
    }
    case "Glob":
      return "Searching files";
    case "Grep":
      return "Searching code";
    case "WebFetch":
      return "Fetching web content";
    case "WebSearch":
      return "Searching the web";
    case "Task":
    case "Agent": {
      const desc = typeof inp.description === "string" ? inp.description : "";
      return desc ? `Subtask: ${desc.length > TASK_DESCRIPTION_DISPLAY_MAX_LENGTH ? desc.slice(0, TASK_DESCRIPTION_DISPLAY_MAX_LENGTH) + "\u2026" : desc}` : "Running subtask";
    }
    case "AskUserQuestion":
      return "Waiting for your answer";
    case "EnterPlanMode":
      return "Planning";
    case "NotebookEdit":
      return "Editing notebook";
    case "TeamCreate": {
      const teamName = typeof inp.team_name === "string" ? inp.team_name : "";
      return teamName ? `Creating team: ${teamName}` : "Creating team";
    }
    case "SendMessage": {
      const recipient = typeof inp.recipient === "string" ? inp.recipient : "";
      return recipient ? `-> ${recipient}` : "Sending message";
    }
    default:
      return `Using ${toolName}`;
  }
}
function getSessionDirs(workspacePath) {
  const dirName = workspacePath.replace(/[^a-zA-Z0-9-]/g, "-");
  const projectDir = path4.join(os3.homedir(), ".claude", "projects", dirName);
  if (fs3.existsSync(projectDir)) return [projectDir];
  const projectsRoot = path4.join(os3.homedir(), ".claude", "projects");
  try {
    if (fs3.existsSync(projectsRoot)) {
      const lowerDirName = dirName.toLowerCase();
      const match = fs3.readdirSync(projectsRoot).find((c) => c.toLowerCase() === lowerDirName);
      if (match) return [path4.join(projectsRoot, match)];
    }
  } catch {
  }
  return [projectDir];
}
function buildLaunchCommand(sessionId, cwd) {
  return { command: "claude", args: ["--session-id", sessionId], env: { PWD: cwd } };
}
function normalizeHookEvent(raw) {
  const eventName = raw.hook_event_name;
  const sessionId = raw.session_id;
  if (typeof eventName !== "string" || typeof sessionId !== "string") return null;
  switch (eventName) {
    case "PreToolUse": {
      const toolName = typeof raw.tool_name === "string" ? raw.tool_name : "";
      const toolInput = typeof raw.tool_input === "object" && raw.tool_input !== null ? raw.tool_input : {};
      return {
        sessionId,
        event: {
          kind: "toolStart",
          toolId: `hook-${Date.now()}`,
          toolName,
          input: toolInput
        }
      };
    }
    case "PostToolUse":
    case "PostToolUseFailure":
      return { sessionId, event: { kind: "toolEnd", toolId: "current" } };
    case "Stop":
      return { sessionId, event: { kind: "turnEnd" } };
    case "UserPromptSubmit":
      return { sessionId, event: { kind: "userTurn" } };
    case "SubagentStart": {
      const agentType = typeof raw.agent_type === "string" ? raw.agent_type : "unknown";
      return {
        sessionId,
        event: {
          kind: "subagentStart",
          parentToolId: "current",
          toolId: `hook-sub-${agentType}-${Date.now()}`,
          toolName: agentType,
          input: raw
        }
      };
    }
    case "SubagentStop":
      return {
        sessionId,
        event: { kind: "subagentEnd", parentToolId: "current", toolId: "current" }
      };
    case "PermissionRequest":
      return { sessionId, event: { kind: "permissionRequest" } };
    case "Notification": {
      const notificationType = typeof raw.notification_type === "string" ? raw.notification_type : "";
      if (notificationType === "permission_prompt") {
        return { sessionId, event: { kind: "permissionRequest" } };
      }
      if (notificationType === "idle_prompt") {
        return { sessionId, event: { kind: "turnEnd" } };
      }
      return null;
    }
    case "SessionStart":
      return {
        sessionId,
        event: {
          kind: "sessionStart",
          source: typeof raw.source === "string" ? raw.source : void 0
        }
      };
    case "SessionEnd":
      return {
        sessionId,
        event: {
          kind: "sessionEnd",
          reason: typeof raw.reason === "string" ? raw.reason : void 0
        }
      };
    // Agent Teams: a teammate went idle / marked a task complete. Normalize as
    // `subagentTurnEnd` so the team handler can route by agent_type to the teammate.
    case "TeammateIdle":
    case "TaskCompleted":
      return {
        sessionId,
        event: { kind: "subagentTurnEnd", parentToolId: "current" }
      };
    // TaskCreated is informational; no AgentEvent shape fits it. Drop.
    case "TaskCreated":
    default:
      return null;
  }
}
function installHooks2(_serverUrl, _authToken) {
  installHooks();
  return Promise.resolve();
}
function uninstallHooks2() {
  uninstallHooks();
  return Promise.resolve();
}
function areHooksInstalled2() {
  return Promise.resolve(areHooksInstalled());
}
var claudeProvider = {
  kind: "hook",
  id: "claude",
  displayName: "Claude Code",
  normalizeHookEvent,
  installHooks: installHooks2,
  uninstallHooks: uninstallHooks2,
  areHooksInstalled: areHooksInstalled2,
  formatToolStatus,
  permissionExemptTools: /* @__PURE__ */ new Set(["Task", "Agent", "AskUserQuestion"]),
  subagentToolNames: /* @__PURE__ */ new Set(["Task", "Agent"]),
  getSessionDirs,
  sessionFilePattern: "*.jsonl",
  buildLaunchCommand,
  team: claudeTeamProvider
};

// server/src/server.ts
var crypto2 = __toESM(require("crypto"));
var fs4 = __toESM(require("fs"));
var http = __toESM(require("http"));
var os4 = __toESM(require("os"));
var path5 = __toESM(require("path"));
var PixelAgentsServer = class {
  server = null;
  config = null;
  ownsServer = false;
  callback = null;
  startTime = Date.now();
  /** Register a callback for incoming hook events from any provider. */
  onHookEvent(callback) {
    this.callback = callback;
  }
  /**
   * Start the HTTP server. If another instance is already running (detected via
   * server.json PID check), reuses that server's config without starting a new one.
   * @returns The server config (port, token) for hook script discovery.
   */
  async start() {
    const existing = this.readServerJson();
    if (existing && isProcessRunning(existing.pid)) {
      this.config = existing;
      this.ownsServer = false;
      console.log(
        `[Pixel Agents] Reusing existing server on port ${existing.port} (PID ${existing.pid})`
      );
      return existing;
    }
    const token = crypto2.randomUUID();
    this.startTime = Date.now();
    return new Promise((resolve5, reject) => {
      this.server = http.createServer((req, res) => {
        this.handleRequest(req, res);
      });
      this.server.on("error", reject);
      this.server.setTimeout(5e3);
      this.server.listen(0, "127.0.0.1", () => {
        const addr = this.server?.address();
        if (addr && typeof addr === "object") {
          this.config = {
            port: addr.port,
            pid: process.pid,
            token,
            startedAt: this.startTime
          };
          this.ownsServer = true;
          this.writeServerJson(this.config);
          this.server.removeListener("error", reject);
          this.server.on("error", (err) => {
            console.error(`[Pixel Agents] Server: error: ${err}`);
          });
          console.log(`[Pixel Agents] Server: listening on 127.0.0.1:${addr.port}`);
          resolve5(this.config);
        } else {
          reject(new Error("Failed to get server address"));
        }
      });
    });
  }
  /** Stop the HTTP server and clean up server.json (only if we own it). */
  stop() {
    if (this.server) {
      this.server.close();
      this.server = null;
    }
    if (this.ownsServer) {
      this.deleteServerJson();
    }
    this.config = null;
    this.ownsServer = false;
  }
  /** Returns the current server config, or null if not started. */
  getConfig() {
    return this.config;
  }
  /** Top-level request router. Dispatches to health or hook handler based on method + path. */
  handleRequest(req, res) {
    const url = req.url ?? "";
    if (req.method === "GET" && url === "/api/health") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          status: "ok",
          uptime: Math.floor((Date.now() - this.startTime) / 1e3),
          pid: process.pid
        })
      );
      return;
    }
    if (req.method === "POST" && url.startsWith(HOOK_API_PREFIX + "/")) {
      this.handleHookRequest(req, res, url);
      return;
    }
    res.writeHead(404);
    res.end();
  }
  /** Handle POST /api/hooks/:providerId. Validates auth, enforces body size limit, parses JSON. */
  handleHookRequest(req, res, url) {
    const authHeader = req.headers["authorization"] ?? "";
    const expectedToken = `Bearer ${this.config?.token ?? ""}`;
    const authBuf = Buffer.from(authHeader);
    const expectedBuf = Buffer.from(expectedToken);
    if (authBuf.length !== expectedBuf.length || !crypto2.timingSafeEqual(authBuf, expectedBuf)) {
      res.writeHead(401);
      res.end("unauthorized");
      return;
    }
    const providerId = url.slice(HOOK_API_PREFIX.length + 1);
    if (!providerId || !/^[a-z0-9-]+$/.test(providerId)) {
      res.writeHead(400);
      res.end("invalid provider id");
      return;
    }
    let body = "";
    let bodySize = 0;
    let responded = false;
    req.on("data", (chunk) => {
      bodySize += chunk.length;
      if (bodySize > MAX_HOOK_BODY_SIZE && !responded) {
        responded = true;
        res.writeHead(413);
        res.end("payload too large");
        req.destroy();
        return;
      }
      if (!responded) {
        body += chunk.toString();
      }
    });
    req.on("end", () => {
      if (responded) return;
      try {
        const event = JSON.parse(body);
        if (event.session_id && event.hook_event_name) {
          this.callback?.(providerId, event);
        }
        res.writeHead(200);
        res.end("ok");
      } catch {
        res.writeHead(400);
        res.end("invalid json");
      }
    });
  }
  /** Returns the absolute path to ~/.pixel-agents/server.json. */
  getServerJsonPath() {
    return path5.join(os4.homedir(), SERVER_JSON_DIR, SERVER_JSON_NAME);
  }
  /** Read and parse server.json. Returns null if missing or malformed. */
  readServerJson() {
    try {
      const filePath = this.getServerJsonPath();
      if (!fs4.existsSync(filePath)) return null;
      return JSON.parse(fs4.readFileSync(filePath, "utf-8"));
    } catch {
      return null;
    }
  }
  /** Write server.json atomically (tmp + rename) with mode 0o600. */
  writeServerJson(config) {
    const filePath = this.getServerJsonPath();
    const dir = path5.dirname(filePath);
    try {
      if (!fs4.existsSync(dir)) {
        fs4.mkdirSync(dir, { recursive: true, mode: 448 });
      }
      const tmpPath = filePath + ".tmp";
      fs4.writeFileSync(tmpPath, JSON.stringify(config, null, 2), { mode: 384 });
      fs4.renameSync(tmpPath, filePath);
    } catch (e) {
      console.error(`[Pixel Agents] Failed to write server.json: ${e}`);
    }
  }
  /** Delete server.json only if the PID inside matches our process (safe for multi-window). */
  deleteServerJson() {
    try {
      const filePath = this.getServerJsonPath();
      if (!fs4.existsSync(filePath)) return;
      const existing = JSON.parse(fs4.readFileSync(filePath, "utf-8"));
      if (existing.pid === process.pid) {
        fs4.unlinkSync(filePath);
      }
    } catch {
    }
  }
};
function isProcessRunning(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

// src/agentManager.ts
var fs7 = __toESM(require("fs"));
var os7 = __toESM(require("os"));
var path9 = __toESM(require("path"));
var vscode2 = __toESM(require("vscode"));

// src/fileWatcher.ts
var fs5 = __toESM(require("fs"));
var os5 = __toESM(require("os"));
var path7 = __toESM(require("path"));
var vscode = __toESM(require("vscode"));

// src/transcriptParser.ts
var path6 = __toESM(require("path"));
var debug2 = process.env.PIXEL_AGENTS_DEBUG !== "0";
var PERMISSION_EXEMPT_TOOLS = /* @__PURE__ */ new Set(["Task", "Agent", "AskUserQuestion"]);
var hookProvider = null;
function setHookProvider(provider) {
  hookProvider = provider;
}
function formatToolStatus2(toolName, input) {
  if (hookProvider) return hookProvider.formatToolStatus(toolName, input);
  return defaultFormatToolStatus(toolName, input);
}
function defaultFormatToolStatus(toolName, input) {
  const base = (p) => typeof p === "string" ? path6.basename(p) : "";
  switch (toolName) {
    case "Read":
      return `Reading ${base(input.file_path)}`;
    case "Edit":
      return `Editing ${base(input.file_path)}`;
    case "Write":
      return `Writing ${base(input.file_path)}`;
    case "Bash": {
      const cmd = input.command || "";
      return `Running: ${cmd.length > BASH_COMMAND_DISPLAY_MAX_LENGTH ? cmd.slice(0, BASH_COMMAND_DISPLAY_MAX_LENGTH) + "\u2026" : cmd}`;
    }
    case "Glob":
      return "Searching files";
    case "Grep":
      return "Searching code";
    case "WebFetch":
      return "Fetching web content";
    case "WebSearch":
      return "Searching the web";
    case "Task":
    case "Agent": {
      const desc = typeof input.description === "string" ? input.description : "";
      return desc ? `Subtask: ${desc.length > TASK_DESCRIPTION_DISPLAY_MAX_LENGTH ? desc.slice(0, TASK_DESCRIPTION_DISPLAY_MAX_LENGTH) + "\u2026" : desc}` : "Running subtask";
    }
    case "AskUserQuestion":
      return "Waiting for your answer";
    case "EnterPlanMode":
      return "Planning";
    case "NotebookEdit":
      return `Editing notebook`;
    case "TeamCreate": {
      const teamName = typeof input.team_name === "string" ? input.team_name : "";
      return teamName ? `Creating team: ${teamName}` : "Creating team";
    }
    case "SendMessage": {
      const recipient = typeof input.recipient === "string" ? input.recipient : "";
      return recipient ? `-> ${recipient}` : "Sending message";
    }
    default:
      return `Using ${toolName}`;
  }
}
function processTranscriptLine(agentId, line, agents, waitingTimers, permissionTimers, webview) {
  const agent = agents.get(agentId);
  if (!agent) return;
  agent.lastDataAt = Date.now();
  agent.linesProcessed++;
  try {
    const record = JSON.parse(line);
    const teamMeta = hookProvider?.team?.extractTeamMetadataFromRecord(record);
    if (teamMeta?.teamName && teamMeta.teamName !== agent.teamName) {
      agent.teamName = teamMeta.teamName;
      agent.agentName = teamMeta.agentName;
      agent.isTeamLead = void 0;
      agent.leadAgentId = void 0;
      if (debug2) {
        console.log(
          `[Pixel Agents] Agent ${agentId} team metadata: team=${agent.teamName}, role=${agent.agentName ?? "lead"}`
        );
      }
      linkTeammates(agentId, agent, agents);
      webview?.postMessage({
        type: "agentTeamInfo",
        id: agentId,
        teamName: agent.teamName,
        agentName: agent.agentName,
        isTeamLead: agent.isTeamLead,
        leadAgentId: agent.leadAgentId
      });
    }
    const usage = record.message?.usage;
    if (usage) {
      if (typeof usage.input_tokens === "number") {
        agent.inputTokens += usage.input_tokens;
      }
      if (typeof usage.output_tokens === "number") {
        agent.outputTokens += usage.output_tokens;
      }
      webview?.postMessage({
        type: "agentTokenUsage",
        id: agentId,
        inputTokens: agent.inputTokens,
        outputTokens: agent.outputTokens
      });
    }
    const assistantContent = record.message?.content ?? record.content;
    if (record.type === "assistant" && Array.isArray(assistantContent)) {
      const blocks = assistantContent;
      const hasToolUse = blocks.some((b) => b.type === "tool_use");
      if (hasToolUse) {
        cancelWaitingTimer(agentId, waitingTimers);
        agent.isWaiting = false;
        agent.hadToolsInTurn = true;
        webview?.postMessage({ type: "agentStatus", id: agentId, status: "active" });
        let hasNonExemptTool = false;
        for (const block of blocks) {
          if (block.type === "tool_use" && block.id) {
            const toolName = block.name || "";
            const status = formatToolStatus2(toolName, block.input || {});
            console.log(
              `[Pixel Agents] JSONL: Agent ${agentId} - tool start: ${block.id} ${status}`
            );
            agent.activeToolIds.add(block.id);
            agent.activeToolStatuses.set(block.id, status);
            agent.activeToolNames.set(block.id, toolName);
            if (!PERMISSION_EXEMPT_TOOLS.has(toolName)) {
              hasNonExemptTool = true;
            }
            if (agent.teamName && toolName === "Agent" && block.input?.run_in_background === true && !agent.teamUsesTmux) {
              agent.teamUsesTmux = true;
              webview?.postMessage({
                type: "agentTeamInfo",
                id: agentId,
                teamName: agent.teamName,
                agentName: agent.agentName,
                isTeamLead: agent.isTeamLead,
                leadAgentId: agent.leadAgentId,
                teamUsesTmux: true
              });
            }
            const isSubagentSpawn = toolName === "Agent" || toolName === "Task";
            if (!agent.hookDelivered || isSubagentSpawn) {
              const runInBackground = isSubagentSpawn && block.input?.run_in_background === true;
              webview?.postMessage({
                type: "agentToolStart",
                id: agentId,
                toolId: block.id,
                status,
                toolName,
                permissionActive: agent.permissionSent,
                runInBackground
              });
            }
          }
        }
        if (hasNonExemptTool && !agent.hookDelivered && !agent.leadAgentId) {
          startPermissionTimer(agentId, agents, permissionTimers, PERMISSION_EXEMPT_TOOLS, webview);
        }
      } else if (blocks.some((b) => b.type === "text") && !agent.hadToolsInTurn) {
        if (!agent.hookDelivered) {
          startWaitingTimer(agentId, TEXT_IDLE_DELAY_MS, agents, waitingTimers, webview);
        }
      }
    } else if (record.type === "assistant" && typeof assistantContent === "string") {
      if (!agent.hadToolsInTurn && !agent.hookDelivered) {
        startWaitingTimer(agentId, TEXT_IDLE_DELAY_MS, agents, waitingTimers, webview);
      }
    } else if (record.type === "assistant" && assistantContent === void 0) {
      console.warn(
        `[Pixel Agents] Agent ${agentId}: assistant record has no content. Keys: ${Object.keys(record).join(", ")}`
      );
    } else if (record.type === "progress") {
      processProgressRecord(agentId, record, agents, waitingTimers, permissionTimers, webview);
    } else if (record.type === "user") {
      const content = record.message?.content ?? record.content;
      if (Array.isArray(content)) {
        const blocks = content;
        const hasToolResult = blocks.some((b) => b.type === "tool_result");
        if (hasToolResult) {
          for (const block of blocks) {
            if (block.type === "tool_result" && block.tool_use_id) {
              const completedToolId = block.tool_use_id;
              const completedToolName = agent.activeToolNames.get(completedToolId);
              if ((completedToolName === "Task" || completedToolName === "Agent") && isAsyncAgentResult(block)) {
                console.log(
                  `[Pixel Agents] Agent ${agentId} background agent launched: ${completedToolId}`
                );
                agent.backgroundAgentToolIds.add(completedToolId);
                continue;
              }
              console.log(
                `[Pixel Agents] JSONL: Agent ${agentId} - tool done: ${block.tool_use_id}`
              );
              if (completedToolName === "Task" || completedToolName === "Agent") {
                agent.activeSubagentToolIds.delete(completedToolId);
                agent.activeSubagentToolNames.delete(completedToolId);
                webview?.postMessage({
                  type: "subagentClear",
                  id: agentId,
                  parentToolId: completedToolId
                });
              }
              agent.activeToolIds.delete(completedToolId);
              agent.activeToolStatuses.delete(completedToolId);
              agent.activeToolNames.delete(completedToolId);
              const isCompletedAgentTool = completedToolName === "Task" || completedToolName === "Agent";
              if (!agent.hookDelivered || isCompletedAgentTool) {
                const toolId = completedToolId;
                setTimeout(() => {
                  webview?.postMessage({
                    type: "agentToolDone",
                    id: agentId,
                    toolId
                  });
                }, TOOL_DONE_DELAY_MS);
              }
            }
          }
          if (agent.activeToolIds.size === 0) {
            agent.hadToolsInTurn = false;
          }
        } else {
          cancelWaitingTimer(agentId, waitingTimers);
          clearAgentActivity(agent, agentId, permissionTimers, webview);
          agent.hadToolsInTurn = false;
        }
      } else if (typeof content === "string" && content.trim()) {
        cancelWaitingTimer(agentId, waitingTimers);
        clearAgentActivity(agent, agentId, permissionTimers, webview);
        agent.hadToolsInTurn = false;
      }
    } else if (record.type === "queue-operation" && record.operation === "enqueue") {
      const content = record.content;
      if (content) {
        const toolIdMatch = content.match(/<tool-use-id>(.*?)<\/tool-use-id>/);
        if (toolIdMatch) {
          const completedToolId = toolIdMatch[1];
          if (agent.backgroundAgentToolIds.has(completedToolId)) {
            console.log(
              `[Pixel Agents] Agent ${agentId} background agent done: ${completedToolId}`
            );
            agent.backgroundAgentToolIds.delete(completedToolId);
            agent.activeSubagentToolIds.delete(completedToolId);
            agent.activeSubagentToolNames.delete(completedToolId);
            webview?.postMessage({
              type: "subagentClear",
              id: agentId,
              parentToolId: completedToolId
            });
            agent.activeToolIds.delete(completedToolId);
            agent.activeToolStatuses.delete(completedToolId);
            agent.activeToolNames.delete(completedToolId);
            if (!agent.hookDelivered) {
              const toolId = completedToolId;
              setTimeout(() => {
                webview?.postMessage({
                  type: "agentToolDone",
                  id: agentId,
                  toolId
                });
              }, TOOL_DONE_DELAY_MS);
            }
          }
        }
      }
    } else if (record.type === "system" && record.subtype === "turn_duration") {
      cancelWaitingTimer(agentId, waitingTimers);
      cancelPermissionTimer(agentId, permissionTimers);
      const hasForegroundTools = agent.activeToolIds.size > agent.backgroundAgentToolIds.size;
      if (hasForegroundTools) {
        for (const toolId of agent.activeToolIds) {
          if (agent.backgroundAgentToolIds.has(toolId)) continue;
          agent.activeToolIds.delete(toolId);
          agent.activeToolStatuses.delete(toolId);
          const toolName = agent.activeToolNames.get(toolId);
          agent.activeToolNames.delete(toolId);
          if (toolName === "Task" || toolName === "Agent") {
            agent.activeSubagentToolIds.delete(toolId);
            agent.activeSubagentToolNames.delete(toolId);
          }
        }
        if (!agent.hookDelivered) {
          webview?.postMessage({ type: "agentToolsClear", id: agentId });
        }
        for (const toolId of agent.backgroundAgentToolIds) {
          const status = agent.activeToolStatuses.get(toolId);
          if (status) {
            webview?.postMessage({
              type: "agentToolStart",
              id: agentId,
              toolId,
              status
            });
          }
        }
      } else if (agent.activeToolIds.size > 0 && agent.backgroundAgentToolIds.size === 0) {
        agent.activeToolIds.clear();
        agent.activeToolStatuses.clear();
        agent.activeToolNames.clear();
        agent.activeSubagentToolIds.clear();
        agent.activeSubagentToolNames.clear();
        if (!agent.hookDelivered) {
          webview?.postMessage({ type: "agentToolsClear", id: agentId });
        }
      }
      agent.isWaiting = true;
      agent.permissionSent = false;
      agent.hadToolsInTurn = false;
      if (!agent.hookDelivered) {
        webview?.postMessage({
          type: "agentStatus",
          id: agentId,
          status: "waiting"
        });
      }
    } else if (record.type && !agent.seenUnknownRecordTypes.has(record.type)) {
      const knownSkippableTypes = /* @__PURE__ */ new Set(["file-history-snapshot", "system", "queue-operation"]);
      if (!knownSkippableTypes.has(record.type)) {
        agent.seenUnknownRecordTypes.add(record.type);
        if (debug2) {
          console.log(
            `[Pixel Agents] JSONL: Agent ${agentId} - unrecognized record type '${record.type}'. Keys: ${Object.keys(record).join(", ")}`
          );
        }
      }
    }
  } catch {
  }
}
function processProgressRecord(agentId, record, agents, _waitingTimers, permissionTimers, webview) {
  const agent = agents.get(agentId);
  if (!agent) return;
  const parentToolId = record.parentToolUseID;
  if (!parentToolId) return;
  const data = record.data;
  if (!data) return;
  const dataType = data.type;
  if (dataType === "bash_progress" || dataType === "mcp_progress") {
    if (agent.activeToolIds.has(parentToolId) && !agent.hookDelivered && !agent.leadAgentId) {
      startPermissionTimer(agentId, agents, permissionTimers, PERMISSION_EXEMPT_TOOLS, webview);
    }
    return;
  }
  const parentToolName = agent.activeToolNames.get(parentToolId);
  if (parentToolName !== "Task" && parentToolName !== "Agent") return;
  const msg = data.message;
  if (!msg) return;
  const msgType = msg.type;
  const innerMsg = msg.message;
  const content = innerMsg?.content;
  if (!Array.isArray(content)) return;
  if (msgType === "assistant") {
    let hasNonExemptSubTool = false;
    for (const block of content) {
      if (block.type === "tool_use" && block.id) {
        const toolName = block.name || "";
        const status = formatToolStatus2(toolName, block.input || {});
        console.log(
          `[Pixel Agents] Agent ${agentId} subagent tool start: ${block.id} ${status} (parent: ${parentToolId})`
        );
        let subTools = agent.activeSubagentToolIds.get(parentToolId);
        if (!subTools) {
          subTools = /* @__PURE__ */ new Set();
          agent.activeSubagentToolIds.set(parentToolId, subTools);
        }
        subTools.add(block.id);
        let subNames = agent.activeSubagentToolNames.get(parentToolId);
        if (!subNames) {
          subNames = /* @__PURE__ */ new Map();
          agent.activeSubagentToolNames.set(parentToolId, subNames);
        }
        subNames.set(block.id, toolName);
        if (!PERMISSION_EXEMPT_TOOLS.has(toolName)) {
          hasNonExemptSubTool = true;
        }
        webview?.postMessage({
          type: "subagentToolStart",
          id: agentId,
          parentToolId,
          toolId: block.id,
          status
        });
      }
    }
    if (hasNonExemptSubTool && !agent.hookDelivered) {
      startPermissionTimer(agentId, agents, permissionTimers, PERMISSION_EXEMPT_TOOLS, webview);
    }
  } else if (msgType === "user") {
    for (const block of content) {
      if (block.type === "tool_result" && block.tool_use_id) {
        console.log(
          `[Pixel Agents] Agent ${agentId} subagent tool done: ${block.tool_use_id} (parent: ${parentToolId})`
        );
        const subTools = agent.activeSubagentToolIds.get(parentToolId);
        if (subTools) {
          subTools.delete(block.tool_use_id);
        }
        const subNames = agent.activeSubagentToolNames.get(parentToolId);
        if (subNames) {
          subNames.delete(block.tool_use_id);
        }
        const toolId = block.tool_use_id;
        setTimeout(() => {
          webview?.postMessage({
            type: "subagentToolDone",
            id: agentId,
            parentToolId,
            toolId
          });
        }, 300);
      }
    }
    let stillHasNonExempt = false;
    for (const [, subNames] of agent.activeSubagentToolNames) {
      for (const [, toolName] of subNames) {
        if (!PERMISSION_EXEMPT_TOOLS.has(toolName)) {
          stillHasNonExempt = true;
          break;
        }
      }
      if (stillHasNonExempt) break;
    }
    if (stillHasNonExempt && !agent.hookDelivered) {
      startPermissionTimer(agentId, agents, permissionTimers, PERMISSION_EXEMPT_TOOLS, webview);
    }
  }
}
function linkTeammates(_agentId, agent, agents) {
  const teamName = agent.teamName;
  if (!teamName) return;
  const teamAgents = [];
  for (const a of agents.values()) {
    if (a.teamName === teamName) {
      teamAgents.push(a);
    }
  }
  let lead;
  for (const a of teamAgents) {
    if (!a.agentName) {
      lead = a;
      break;
    }
  }
  if (!lead) {
    for (const a of teamAgents) {
      if (a.isTeamLead) {
        lead = a;
        break;
      }
    }
  }
  if (!lead) {
    lead = teamAgents[0];
  }
  for (const a of teamAgents) {
    if (a.id === lead.id) {
      a.isTeamLead = true;
      a.leadAgentId = void 0;
    } else {
      a.isTeamLead = false;
      a.leadAgentId = lead.id;
    }
  }
}
function isAsyncAgentResult(block) {
  const content = block.content;
  if (Array.isArray(content)) {
    for (const item of content) {
      if (typeof item === "object" && item !== null && typeof item.text === "string" && item.text.startsWith(
        "Async agent launched successfully."
      )) {
        return true;
      }
    }
  } else if (typeof content === "string") {
    return content.startsWith("Async agent launched successfully.");
  }
  return false;
}

// src/fileWatcher.ts
var debug3 = process.env.PIXEL_AGENTS_DEBUG !== "0";
var dismissedJsonlFiles = /* @__PURE__ */ new Map();
var clearDismissedFiles = /* @__PURE__ */ new Set();
var seededMtimes = /* @__PURE__ */ new Map();
var pendingClearFiles = /* @__PURE__ */ new Map();
var clearDetectionDeps = null;
function startFileWatching(agentId, _filePath, agents, _fileWatchers, pollingTimers, waitingTimers, permissionTimers, webview) {
  const interval = setInterval(() => {
    if (!agents.has(agentId)) {
      clearInterval(interval);
      return;
    }
    const agent = agents.get(agentId);
    const prevOffset = agent.fileOffset;
    readNewLines(agentId, agents, waitingTimers, permissionTimers, webview);
    if (!agent.hookDelivered && clearDetectionDeps && agent.fileOffset === prevOffset && agent.terminalRef && !agent.isExternal && ![...agents.values()].some((a) => a.isExternal) && agent.linesProcessed > 0 && clearDetectionDeps.activeAgentIdRef.current === agentId && Date.now() - agent.lastDataAt > CLEAR_IDLE_THRESHOLD_MS) {
      const deps = clearDetectionDeps;
      try {
        const dirFiles = fs5.readdirSync(deps.projectDir).filter((f) => f.endsWith(".jsonl")).map((f) => path7.join(deps.projectDir, f));
        for (const file of dirFiles) {
          if (deps.knownJsonlFiles.has(file)) continue;
          if (dismissedJsonlFiles.has(file)) continue;
          let tracked = false;
          for (const a of agents.values()) {
            if (a.jsonlFile === file) {
              tracked = true;
              break;
            }
          }
          if (tracked) continue;
          try {
            const buf = Buffer.alloc(8192);
            const fd = fs5.openSync(file, "r");
            const bytesRead = fs5.readSync(fd, buf, 0, 8192, 0);
            fs5.closeSync(fd);
            if (!buf.toString("utf-8", 0, bytesRead).includes("/clear</command-name>")) continue;
          } catch {
            continue;
          }
          deps.knownJsonlFiles.add(file);
          console.log(
            `[Pixel Agents] Watcher: Agent ${agentId} - /clear detected, reassigning to ${path7.basename(file)}`
          );
          reassignAgentToFile(
            agentId,
            file,
            agents,
            deps.fileWatchers,
            deps.pollingTimers,
            deps.waitingTimers,
            deps.permissionTimers,
            deps.webview,
            deps.persistAgents
          );
          break;
        }
      } catch {
      }
    }
  }, FILE_WATCHER_POLL_INTERVAL_MS);
  pollingTimers.set(agentId, interval);
}
function readNewLines(agentId, agents, waitingTimers, permissionTimers, webview) {
  const agent = agents.get(agentId);
  if (!agent) return;
  try {
    const stat = fs5.statSync(agent.jsonlFile);
    if (stat.size <= agent.fileOffset) return;
    const MAX_READ_BYTES = 65536;
    const bytesToRead = Math.min(stat.size - agent.fileOffset, MAX_READ_BYTES);
    const buf = Buffer.alloc(bytesToRead);
    const fd = fs5.openSync(agent.jsonlFile, "r");
    fs5.readSync(fd, buf, 0, buf.length, agent.fileOffset);
    fs5.closeSync(fd);
    agent.fileOffset += bytesToRead;
    const text = agent.lineBuffer + buf.toString("utf-8");
    const lines = text.split("\n");
    agent.lineBuffer = lines.pop() || "";
    const hasLines = lines.some((l) => l.trim());
    if (hasLines) {
      cancelWaitingTimer(agentId, waitingTimers);
      cancelPermissionTimer(agentId, permissionTimers);
      if (agent.permissionSent && !agent.hookDelivered && !agent.leadAgentId) {
        agent.permissionSent = false;
        webview?.postMessage({ type: "agentToolPermissionClear", id: agentId });
      }
    }
    for (const line of lines) {
      if (!line.trim()) continue;
      processTranscriptLine(agentId, line, agents, waitingTimers, permissionTimers, webview);
    }
  } catch (e) {
    if (e instanceof Error && "code" in e && e.code === "ENOENT") return;
    console.log(`[Pixel Agents] Watcher: Agent ${agentId} - read error: ${e}`);
  }
}
var trackedProjectDirs = /* @__PURE__ */ new Set();
function isTrackedProjectDir(dir) {
  if (trackedProjectDirs.has(dir)) return true;
  const resolved = path7.resolve(dir).toLowerCase();
  for (const tracked of trackedProjectDirs) {
    if (path7.resolve(tracked).toLowerCase() === resolved) return true;
  }
  return false;
}
function ensureProjectScan(projectDir, knownJsonlFiles, projectScanTimerRef, activeAgentIdRef, nextAgentIdRef, agents, fileWatchers, pollingTimers, waitingTimers, permissionTimers, webview, persistAgents2, _onAgentCreated, hooksEnabledRef) {
  if (!clearDetectionDeps) {
    clearDetectionDeps = {
      projectDir,
      knownJsonlFiles,
      activeAgentIdRef,
      fileWatchers,
      pollingTimers,
      waitingTimers,
      permissionTimers,
      webview,
      persistAgents: persistAgents2
    };
  }
  try {
    const files = fs5.readdirSync(projectDir).filter((f) => f.endsWith(".jsonl")).map((f) => path7.join(projectDir, f));
    for (const f of files) {
      knownJsonlFiles.add(f);
      try {
        const stat = fs5.statSync(f);
        seededMtimes.set(f, stat.mtimeMs);
      } catch {
      }
    }
  } catch {
  }
  trackedProjectDirs.add(projectDir);
  if (projectScanTimerRef.current) return;
  projectScanTimerRef.current = setInterval(() => {
    scanAllTeammateFiles(
      nextAgentIdRef,
      agents,
      fileWatchers,
      pollingTimers,
      waitingTimers,
      permissionTimers,
      webview,
      persistAgents2
    );
    const toRemove = scanTeamConfigsForRemovals(agents);
    for (const id of toRemove) {
      teammateRemovalCallback?.(id);
    }
    if (hooksEnabledRef?.current) return;
    for (const dir of trackedProjectDirs) {
      scanForNewJsonlFiles(
        dir,
        knownJsonlFiles,
        activeAgentIdRef,
        nextAgentIdRef,
        agents,
        fileWatchers,
        pollingTimers,
        waitingTimers,
        permissionTimers,
        webview,
        persistAgents2
      );
    }
  }, PROJECT_SCAN_INTERVAL_MS);
}
function scanForNewJsonlFiles(projectDir, knownJsonlFiles, activeAgentIdRef, nextAgentIdRef, agents, fileWatchers, pollingTimers, waitingTimers, permissionTimers, webview, persistAgents2, onAgentCreated) {
  let files;
  try {
    files = fs5.readdirSync(projectDir).filter((f) => f.endsWith(".jsonl")).map((f) => path7.join(projectDir, f));
  } catch {
    return;
  }
  for (const file of files) {
    if (knownJsonlFiles.has(file)) continue;
    const activeTerminal = vscode.window.activeTerminal;
    if (activeTerminal && activeTerminal.name.startsWith(TERMINAL_NAME_PREFIX)) {
      let owned = false;
      for (const agent of agents.values()) {
        if (agent.terminalRef === activeTerminal) {
          owned = true;
          break;
        }
      }
      if (!owned) {
        knownJsonlFiles.add(file);
        adoptTerminalForFile(
          activeTerminal,
          file,
          projectDir,
          nextAgentIdRef,
          agents,
          activeAgentIdRef,
          fileWatchers,
          pollingTimers,
          waitingTimers,
          permissionTimers,
          webview,
          persistAgents2
        );
      } else {
        for (const terminal of vscode.window.terminals) {
          if (!terminal.name.startsWith(TERMINAL_NAME_PREFIX)) continue;
          let owned2 = false;
          for (const agent of agents.values()) {
            if (agent.terminalRef === terminal) {
              owned2 = true;
              break;
            }
          }
          if (!owned2) {
            knownJsonlFiles.add(file);
            adoptTerminalForFile(
              terminal,
              file,
              projectDir,
              nextAgentIdRef,
              agents,
              activeAgentIdRef,
              fileWatchers,
              pollingTimers,
              waitingTimers,
              permissionTimers,
              webview,
              persistAgents2,
              onAgentCreated
            );
            break;
          }
        }
      }
    }
  }
  for (const [id, agent] of agents) {
    if (agent.isExternal) continue;
    if (agent.terminalRef && agent.terminalRef.exitStatus !== void 0) {
      console.log(`[Pixel Agents] Watcher: Agent ${id} - terminal closed, cleaning up orphan`);
      fileWatchers.get(id)?.close();
      fileWatchers.delete(id);
      const pt = pollingTimers.get(id);
      if (pt) {
        clearInterval(pt);
      }
      pollingTimers.delete(id);
      cancelWaitingTimer(id, waitingTimers);
      cancelPermissionTimer(id, permissionTimers);
      agents.delete(id);
      persistAgents2();
      webview?.postMessage({ type: "agentClosed", id });
    }
  }
}
function adoptTerminalForFile(terminal, jsonlFile, projectDir, nextAgentIdRef, agents, activeAgentIdRef, fileWatchers, pollingTimers, waitingTimers, permissionTimers, webview, persistAgents2, onAgentCreated) {
  const id = nextAgentIdRef.current++;
  const sessionId = path7.basename(jsonlFile, ".jsonl");
  let fileOffset = 0;
  try {
    const stat = fs5.statSync(jsonlFile);
    fileOffset = stat.size;
  } catch {
  }
  const agent = {
    id,
    sessionId,
    terminalRef: terminal,
    isExternal: false,
    projectDir,
    jsonlFile,
    fileOffset,
    lineBuffer: "",
    activeToolIds: /* @__PURE__ */ new Set(),
    activeToolStatuses: /* @__PURE__ */ new Map(),
    activeToolNames: /* @__PURE__ */ new Map(),
    activeSubagentToolIds: /* @__PURE__ */ new Map(),
    activeSubagentToolNames: /* @__PURE__ */ new Map(),
    backgroundAgentToolIds: /* @__PURE__ */ new Set(),
    isWaiting: false,
    permissionSent: false,
    hadToolsInTurn: false,
    lastDataAt: 0,
    linesProcessed: 0,
    seenUnknownRecordTypes: /* @__PURE__ */ new Set(),
    hookDelivered: false,
    inputTokens: 0,
    outputTokens: 0
  };
  agents.set(id, agent);
  activeAgentIdRef.current = id;
  persistAgents2();
  onAgentCreated?.(agent);
  console.log(
    `[Pixel Agents] Watcher: Agent ${id} - adopted terminal "${terminal.name}" for ${path7.basename(jsonlFile)}`
  );
  webview?.postMessage({ type: "agentCreated", id });
  startFileWatching(
    id,
    jsonlFile,
    agents,
    fileWatchers,
    pollingTimers,
    waitingTimers,
    permissionTimers,
    webview
  );
  readNewLines(id, agents, waitingTimers, permissionTimers, webview);
}
var knownTeammateFiles = /* @__PURE__ */ new Set();
var teammateRemovalCallback = null;
var teamProvider = null;
function setTeammateRemovalCallback(cb) {
  teammateRemovalCallback = cb;
}
function setTeamProvider(provider) {
  teamProvider = provider;
}
function readTeammateMeta(jsonlFile) {
  if (!teamProvider) return null;
  try {
    const metaFile = teamProvider.resolveTeammateMetadataPath(jsonlFile);
    if (fs5.existsSync(metaFile)) {
      return teamProvider.parseTeammateMetadata(fs5.readFileSync(metaFile, "utf-8"));
    }
  } catch {
  }
  return null;
}
function scanForTeammateFiles(projectDir, sessionId, parentAgentId, nextAgentIdRef, agents, fileWatchers, pollingTimers, waitingTimers, permissionTimers, webview, persistAgents2, onAgentCreated) {
  if (!teamProvider) return;
  const teammateDir = teamProvider.resolveTeammateJsonlDir(projectDir, sessionId);
  let files;
  try {
    files = fs5.readdirSync(teammateDir).filter((f) => f.endsWith(".jsonl")).map((f) => path7.join(teammateDir, f));
  } catch {
    return;
  }
  const parentAgent = agents.get(parentAgentId);
  for (const file of files) {
    if (knownTeammateFiles.has(file)) continue;
    let alreadyTracked = false;
    for (const a of agents.values()) {
      if (a.jsonlFile === file) {
        alreadyTracked = true;
        break;
      }
    }
    if (alreadyTracked) continue;
    const teammateName = readTeammateMeta(file);
    if (!teammateName) continue;
    knownTeammateFiles.add(file);
    let existingTeammate;
    for (const a of agents.values()) {
      if (a.leadAgentId === parentAgentId && a.agentName === teammateName) {
        existingTeammate = a;
        break;
      }
    }
    if (existingTeammate) {
      if (debug3)
        console.log(
          `[Pixel Agents] Teammate "${teammateName}" already exists (Agent ${existingTeammate.id}), reassigning to ${path7.basename(file)}`
        );
      const oldTimer = pollingTimers.get(existingTeammate.id);
      if (oldTimer) clearInterval(oldTimer);
      pollingTimers.delete(existingTeammate.id);
      existingTeammate.jsonlFile = file;
      existingTeammate.fileOffset = 0;
      existingTeammate.lineBuffer = "";
      existingTeammate.lastDataAt = Date.now();
      existingTeammate.linesProcessed = 0;
      existingTeammate.isWaiting = false;
      startFileWatching(
        existingTeammate.id,
        file,
        agents,
        fileWatchers,
        pollingTimers,
        waitingTimers,
        permissionTimers,
        webview
      );
      readNewLines(existingTeammate.id, agents, waitingTimers, permissionTimers, webview);
      continue;
    }
    const id = nextAgentIdRef.current++;
    const agent = {
      id,
      sessionId,
      terminalRef: void 0,
      isExternal: true,
      projectDir,
      jsonlFile: file,
      fileOffset: 0,
      lineBuffer: "",
      activeToolIds: /* @__PURE__ */ new Set(),
      activeToolStatuses: /* @__PURE__ */ new Map(),
      activeToolNames: /* @__PURE__ */ new Map(),
      activeSubagentToolIds: /* @__PURE__ */ new Map(),
      activeSubagentToolNames: /* @__PURE__ */ new Map(),
      backgroundAgentToolIds: /* @__PURE__ */ new Set(),
      isWaiting: false,
      permissionSent: false,
      hadToolsInTurn: false,
      // Keep hookDelivered false: teammates need JSONL-based tool tracking
      // (agentToolStart messages). Permission events are routed from the lead's
      // hooks via handlePermissionRequest forwarding.
      hookDelivered: false,
      lastDataAt: Date.now(),
      linesProcessed: 0,
      seenUnknownRecordTypes: /* @__PURE__ */ new Set(),
      inputTokens: 0,
      outputTokens: 0,
      // Agent Teams fields
      agentName: teammateName,
      leadAgentId: parentAgentId,
      teamName: parentAgent?.teamName
    };
    agents.set(id, agent);
    persistAgents2();
    console.log(
      `[Pixel Agents] Teammate detected: "${teammateName}" (Agent ${id}) for parent Agent ${parentAgentId} (${path7.basename(file)})`
    );
    webview?.postMessage({
      type: "agentCreated",
      id,
      isTeammate: true,
      teammateName,
      parentAgentId,
      teamName: parentAgent?.teamName
    });
    onAgentCreated?.(agent);
    startFileWatching(
      id,
      file,
      agents,
      fileWatchers,
      pollingTimers,
      waitingTimers,
      permissionTimers,
      webview
    );
    readNewLines(id, agents, waitingTimers, permissionTimers, webview);
  }
}
function scanTeamConfigsForRemovals(agents) {
  const toRemove = [];
  if (!teamProvider) return toRemove;
  const teammatesByTeam = /* @__PURE__ */ new Map();
  for (const [id, agent] of agents) {
    if (agent.leadAgentId === void 0 || agent.teamUsesTmux || !agent.teamName) continue;
    let list = teammatesByTeam.get(agent.teamName);
    if (!list) {
      list = [];
      teammatesByTeam.set(agent.teamName, list);
    }
    list.push({ id, agent });
  }
  for (const [teamName, members] of teammatesByTeam) {
    const memberNames = teamProvider.getTeamMembers(teamName);
    for (const { id, agent } of members) {
      if (memberNames === null) {
        toRemove.push(id);
      } else if (agent.agentName && !memberNames.has(agent.agentName)) {
        toRemove.push(id);
      }
    }
  }
  return toRemove;
}
function scanAllTeammateFiles(nextAgentIdRef, agents, fileWatchers, pollingTimers, waitingTimers, permissionTimers, webview, persistAgents2, onAgentCreated) {
  for (const [agentId, agent] of agents) {
    if (agent.leadAgentId !== void 0) continue;
    if (!agent.sessionId || !agent.projectDir) continue;
    if (!agent.teamName) continue;
    scanForTeammateFiles(
      agent.projectDir,
      agent.sessionId,
      agentId,
      nextAgentIdRef,
      agents,
      fileWatchers,
      pollingTimers,
      waitingTimers,
      permissionTimers,
      webview,
      persistAgents2,
      onAgentCreated
    );
  }
}
function adoptExternalSessionFromHook(sessionId, transcriptPath, cwd, knownJsonlFiles, nextAgentIdRef, agents, fileWatchers, pollingTimers, waitingTimers, permissionTimers, webview, persistAgents2, onAgentCreated) {
  if (transcriptPath) {
    for (const agent of agents.values()) {
      if (agent.jsonlFile === transcriptPath) return;
    }
    if (dismissedJsonlFiles.has(transcriptPath)) return;
    if (clearDismissedFiles.has(transcriptPath)) return;
    knownJsonlFiles.add(transcriptPath);
    const projectDir = path7.dirname(transcriptPath);
    const folderName = folderNameFromProjectDir(path7.basename(projectDir));
    adoptExternalSession(
      transcriptPath,
      projectDir,
      nextAgentIdRef,
      agents,
      fileWatchers,
      pollingTimers,
      waitingTimers,
      permissionTimers,
      webview,
      persistAgents2,
      folderName
    );
    const adoptedAgent = [...agents.values()].find((a) => a.jsonlFile === transcriptPath);
    if (adoptedAgent && debug3) {
      console.log(
        `[Pixel Agents] Hook: Agent ${adoptedAgent.id} - detected external session ${path7.basename(transcriptPath)}${adoptedAgent.folderName ? ` (${adoptedAgent.folderName})` : ""}`
      );
    }
    if (adoptedAgent) {
      adoptedAgent.sessionId = sessionId;
      adoptedAgent.hookDelivered = true;
      onAgentCreated?.(adoptedAgent);
    }
  } else {
    const id = nextAgentIdRef.current++;
    const folderName = cwd ? path7.basename(cwd) : void 0;
    const agent = {
      id,
      sessionId,
      terminalRef: void 0,
      isExternal: true,
      projectDir: cwd,
      jsonlFile: "",
      fileOffset: 0,
      lineBuffer: "",
      activeToolIds: /* @__PURE__ */ new Set(),
      activeToolStatuses: /* @__PURE__ */ new Map(),
      activeToolNames: /* @__PURE__ */ new Map(),
      activeSubagentToolIds: /* @__PURE__ */ new Map(),
      activeSubagentToolNames: /* @__PURE__ */ new Map(),
      backgroundAgentToolIds: /* @__PURE__ */ new Set(),
      isWaiting: false,
      permissionSent: false,
      hadToolsInTurn: false,
      hookDelivered: true,
      hooksOnly: true,
      lastDataAt: Date.now(),
      linesProcessed: 0,
      seenUnknownRecordTypes: /* @__PURE__ */ new Set(),
      folderName,
      inputTokens: 0,
      outputTokens: 0
    };
    agents.set(id, agent);
    persistAgents2();
    if (debug3) {
      console.log(
        `[Pixel Agents] Hook: Agent ${id} - detected hooks-only external session${folderName ? ` (${folderName})` : ""}`
      );
    }
    webview?.postMessage({ type: "agentCreated", id, folderName });
    onAgentCreated?.(agent);
  }
}
function adoptExternalSession(jsonlFile, projectDir, nextAgentIdRef, agents, fileWatchers, pollingTimers, waitingTimers, permissionTimers, webview, persistAgents2, folderName) {
  const id = nextAgentIdRef.current++;
  let fileOffset = 0;
  try {
    const stat = fs5.statSync(jsonlFile);
    fileOffset = stat.size;
  } catch {
  }
  const agent = {
    id,
    sessionId: path7.basename(jsonlFile, ".jsonl"),
    terminalRef: void 0,
    isExternal: true,
    projectDir,
    jsonlFile,
    fileOffset,
    lineBuffer: "",
    activeToolIds: /* @__PURE__ */ new Set(),
    activeToolStatuses: /* @__PURE__ */ new Map(),
    activeToolNames: /* @__PURE__ */ new Map(),
    activeSubagentToolIds: /* @__PURE__ */ new Map(),
    activeSubagentToolNames: /* @__PURE__ */ new Map(),
    backgroundAgentToolIds: /* @__PURE__ */ new Set(),
    isWaiting: false,
    permissionSent: false,
    hadToolsInTurn: false,
    hookDelivered: false,
    lastDataAt: Date.now(),
    linesProcessed: 0,
    seenUnknownRecordTypes: /* @__PURE__ */ new Set(),
    folderName,
    inputTokens: 0,
    outputTokens: 0
  };
  agents.set(id, agent);
  persistAgents2();
  webview?.postMessage({ type: "agentCreated", id, isExternal: true, folderName });
  startFileWatching(
    id,
    jsonlFile,
    agents,
    fileWatchers,
    pollingTimers,
    waitingTimers,
    permissionTimers,
    webview
  );
  readNewLines(id, agents, waitingTimers, permissionTimers, webview);
}
function startExternalSessionScanning(_projectDir, knownJsonlFiles, nextAgentIdRef, agents, fileWatchers, pollingTimers, waitingTimers, permissionTimers, _jsonlPollTimers, webview, persistAgents2, watchAllSessionsRef, hooksEnabledRef) {
  return setInterval(() => {
    if (!hooksEnabledRef?.current) {
      for (const dir of trackedProjectDirs) {
        scanExternalDir(
          dir,
          knownJsonlFiles,
          nextAgentIdRef,
          agents,
          fileWatchers,
          pollingTimers,
          waitingTimers,
          permissionTimers,
          webview,
          persistAgents2
        );
      }
    }
    if (watchAllSessionsRef?.current) {
      scanGlobalProjectDirs(
        knownJsonlFiles,
        nextAgentIdRef,
        agents,
        fileWatchers,
        pollingTimers,
        waitingTimers,
        permissionTimers,
        webview,
        persistAgents2
      );
    }
  }, EXTERNAL_SCAN_INTERVAL_MS);
}
function scanExternalDir(projectDir, knownJsonlFiles, nextAgentIdRef, agents, fileWatchers, pollingTimers, waitingTimers, permissionTimers, webview, persistAgents2) {
  let files;
  try {
    files = fs5.readdirSync(projectDir).filter((f) => f.endsWith(".jsonl")).map((f) => path7.join(projectDir, f));
  } catch {
    return;
  }
  const now = Date.now();
  const hasOrphanedInternal = [...agents.values()].some((a) => {
    if (a.isExternal || a.projectDir !== projectDir) return false;
    try {
      fs5.statSync(a.jsonlFile);
      return false;
    } catch {
      return true;
    }
  });
  if (hasOrphanedInternal) return;
  for (const file of files) {
    const seededMtime = seededMtimes.get(file);
    if (seededMtime !== void 0) {
      try {
        const stat = fs5.statSync(file);
        if (stat.mtimeMs > seededMtime) {
          seededMtimes.delete(file);
          knownJsonlFiles.delete(file);
        }
      } catch {
      }
      continue;
    }
    if (knownJsonlFiles.has(file)) continue;
    if (clearDismissedFiles.has(file)) continue;
    const dismissedAt = dismissedJsonlFiles.get(file);
    if (dismissedAt && now - dismissedAt < DISMISSED_COOLDOWN_MS) continue;
    if (dismissedAt) dismissedJsonlFiles.delete(file);
    const normalizedFile = path7.resolve(file);
    let tracked = false;
    for (const agent of agents.values()) {
      if (path7.resolve(agent.jsonlFile) === normalizedFile) {
        tracked = true;
        break;
      }
    }
    if (tracked) continue;
    try {
      const stat = fs5.statSync(file);
      if (now - stat.mtimeMs > EXTERNAL_ACTIVE_THRESHOLD_MS) continue;
    } catch {
      continue;
    }
    try {
      const buf = Buffer.alloc(8192);
      const fd = fs5.openSync(file, "r");
      const bytesRead = fs5.readSync(fd, buf, 0, 8192, 0);
      fs5.closeSync(fd);
      if (buf.toString("utf-8", 0, bytesRead).includes("/clear</command-name>")) {
        if (!pendingClearFiles.has(file)) {
          pendingClearFiles.set(file, now);
          continue;
        }
        pendingClearFiles.delete(file);
      }
    } catch {
      continue;
    }
    knownJsonlFiles.add(file);
    console.log(`[Pixel Agents] Watcher: detected external session ${path7.basename(file)}`);
    adoptExternalSession(
      file,
      projectDir,
      nextAgentIdRef,
      agents,
      fileWatchers,
      pollingTimers,
      waitingTimers,
      permissionTimers,
      webview,
      persistAgents2
    );
  }
}
function folderNameFromProjectDir(dirName) {
  const parts = dirName.replace(/^-+/, "").split("-");
  return parts[parts.length - 1] || dirName;
}
function scanGlobalProjectDirs(knownJsonlFiles, nextAgentIdRef, agents, fileWatchers, pollingTimers, waitingTimers, permissionTimers, webview, persistAgents2) {
  const projectsRoot = path7.join(os5.homedir(), ".claude", "projects");
  let dirs;
  try {
    dirs = fs5.readdirSync(projectsRoot, { withFileTypes: true }).filter((d) => d.isDirectory());
  } catch {
    return;
  }
  const now = Date.now();
  for (const dir of dirs) {
    const dirPath = path7.join(projectsRoot, dir.name);
    if (trackedProjectDirs.has(dirPath)) continue;
    let files;
    try {
      files = fs5.readdirSync(dirPath).filter((f) => f.endsWith(".jsonl")).map((f) => path7.join(dirPath, f));
    } catch {
      continue;
    }
    for (const file of files) {
      if (knownJsonlFiles.has(file)) continue;
      let tracked = false;
      for (const agent of agents.values()) {
        if (agent.jsonlFile === file) {
          tracked = true;
          break;
        }
      }
      if (tracked) continue;
      try {
        const stat = fs5.statSync(file);
        if (stat.size < GLOBAL_SCAN_ACTIVE_MIN_SIZE) continue;
        if (now - stat.mtimeMs > GLOBAL_SCAN_ACTIVE_MAX_AGE_MS) continue;
      } catch {
        continue;
      }
      const folderName = folderNameFromProjectDir(dir.name);
      knownJsonlFiles.add(file);
      console.log(
        `[Pixel Agents] Watcher: detected global session ${path7.basename(file)} (${folderName})`
      );
      adoptExternalSession(
        file,
        dirPath,
        nextAgentIdRef,
        agents,
        fileWatchers,
        pollingTimers,
        waitingTimers,
        permissionTimers,
        webview,
        persistAgents2,
        folderName
      );
    }
  }
}
function startStaleExternalAgentCheck(agents, knownJsonlFiles, fileWatchers, pollingTimers, waitingTimers, permissionTimers, jsonlPollTimers, webview, persistAgents2, hooksEnabledRef) {
  return setInterval(() => {
    if (hooksEnabledRef?.current) return;
    const toRemove = [];
    for (const [id, agent] of agents) {
      if (!agent.isExternal) continue;
      try {
        fs5.statSync(agent.jsonlFile);
      } catch {
        toRemove.push(id);
      }
    }
    for (const id of toRemove) {
      const agent = agents.get(id);
      if (agent) {
        knownJsonlFiles.delete(agent.jsonlFile);
      }
      console.log(`[Pixel Agents] Watcher: Agent ${id} - removing stale external agent`);
      removeAgent(
        id,
        agents,
        fileWatchers,
        pollingTimers,
        waitingTimers,
        permissionTimers,
        jsonlPollTimers,
        persistAgents2
      );
      webview?.postMessage({ type: "agentClosed", id });
    }
  }, EXTERNAL_STALE_CHECK_INTERVAL_MS);
}
function reassignAgentToFile(agentId, newFilePath, agents, fileWatchers, pollingTimers, waitingTimers, permissionTimers, webview, persistAgents2) {
  const agent = agents.get(agentId);
  if (!agent) return;
  fileWatchers.get(agentId)?.close();
  fileWatchers.delete(agentId);
  const pt = pollingTimers.get(agentId);
  if (pt) {
    clearInterval(pt);
  }
  pollingTimers.delete(agentId);
  cancelWaitingTimer(agentId, waitingTimers);
  cancelPermissionTimer(agentId, permissionTimers);
  clearAgentActivity(agent, agentId, permissionTimers, webview);
  clearDismissedFiles.add(agent.jsonlFile);
  agent.sessionId = path7.basename(newFilePath, ".jsonl");
  agent.jsonlFile = newFilePath;
  agent.fileOffset = 0;
  agent.lineBuffer = "";
  persistAgents2();
  startFileWatching(
    agentId,
    newFilePath,
    agents,
    fileWatchers,
    pollingTimers,
    waitingTimers,
    permissionTimers,
    webview
  );
  readNewLines(agentId, agents, waitingTimers, permissionTimers, webview);
}

// src/layoutPersistence.ts
var fs6 = __toESM(require("fs"));
var os6 = __toESM(require("os"));
var path8 = __toESM(require("path"));
function getLayoutFilePath() {
  return path8.join(os6.homedir(), LAYOUT_FILE_DIR, LAYOUT_FILE_NAME);
}
function readLayoutFromFile() {
  const filePath = getLayoutFilePath();
  try {
    if (!fs6.existsSync(filePath)) return null;
    const raw = fs6.readFileSync(filePath, "utf-8");
    return JSON.parse(raw);
  } catch (err) {
    console.error("[Pixel Agents] Failed to read layout file:", err);
    return null;
  }
}
function writeLayoutToFile(layout) {
  const filePath = getLayoutFilePath();
  const dir = path8.dirname(filePath);
  try {
    if (!fs6.existsSync(dir)) {
      fs6.mkdirSync(dir, { recursive: true });
    }
    const json = JSON.stringify(layout, null, 2);
    const tmpPath = filePath + ".tmp";
    fs6.writeFileSync(tmpPath, json, "utf-8");
    fs6.renameSync(tmpPath, filePath);
  } catch (err) {
    console.error("[Pixel Agents] Failed to write layout file:", err);
  }
}
function migrateAndLoadLayout(context, defaultLayout) {
  const fromFile = readLayoutFromFile();
  if (fromFile) {
    const fileRevision = fromFile[LAYOUT_REVISION_KEY] ?? 0;
    const defaultRevision = defaultLayout?.[LAYOUT_REVISION_KEY] ?? 0;
    if (defaultRevision > fileRevision) {
      console.log(
        `[Pixel Agents] Layout revision outdated (${fileRevision} < ${defaultRevision}), resetting to bundled default`
      );
      writeLayoutToFile(defaultLayout);
      return { layout: defaultLayout, wasReset: true };
    }
    console.log("[Pixel Agents] Layout loaded from file");
    return { layout: fromFile, wasReset: false };
  }
  const fromState = context.workspaceState.get(WORKSPACE_KEY_LAYOUT);
  if (fromState) {
    console.log("[Pixel Agents] Migrating layout from workspace state to file");
    writeLayoutToFile(fromState);
    context.workspaceState.update(WORKSPACE_KEY_LAYOUT, void 0);
    return { layout: fromState, wasReset: false };
  }
  if (defaultLayout) {
    console.log("[Pixel Agents] Writing bundled default layout to file");
    writeLayoutToFile(defaultLayout);
    return { layout: defaultLayout, wasReset: false };
  }
  return null;
}
function watchLayoutFile(onExternalChange) {
  const filePath = getLayoutFilePath();
  let skipNextChange = false;
  let lastMtime = 0;
  let fsWatcher = null;
  let pollTimer = null;
  let disposed = false;
  try {
    if (fs6.existsSync(filePath)) {
      lastMtime = fs6.statSync(filePath).mtimeMs;
    }
  } catch {
  }
  function checkForChange() {
    if (disposed) return;
    try {
      if (!fs6.existsSync(filePath)) return;
      const stat = fs6.statSync(filePath);
      if (stat.mtimeMs <= lastMtime) return;
      lastMtime = stat.mtimeMs;
      if (skipNextChange) {
        skipNextChange = false;
        return;
      }
      const raw = fs6.readFileSync(filePath, "utf-8");
      const layout = JSON.parse(raw);
      console.log("[Pixel Agents] External layout change detected");
      onExternalChange(layout);
    } catch (err) {
      console.error("[Pixel Agents] Error checking layout file:", err);
    }
  }
  function startFsWatch() {
    if (disposed || fsWatcher) return;
    try {
      if (!fs6.existsSync(filePath)) return;
      fsWatcher = fs6.watch(filePath, () => {
        checkForChange();
      });
      fsWatcher.on("error", (err) => {
        console.log(`[Pixel Agents] Layout: fs.watch error: ${err.message}`);
        fsWatcher?.close();
        fsWatcher = null;
      });
    } catch {
    }
  }
  startFsWatch();
  pollTimer = setInterval(() => {
    if (disposed) return;
    if (!fsWatcher) {
      startFsWatch();
    }
    checkForChange();
  }, LAYOUT_FILE_POLL_INTERVAL_MS);
  return {
    markOwnWrite() {
      skipNextChange = true;
      try {
        if (fs6.existsSync(filePath)) {
          lastMtime = fs6.statSync(filePath).mtimeMs;
        }
      } catch {
      }
    },
    dispose() {
      disposed = true;
      fsWatcher?.close();
      fsWatcher = null;
      if (pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
    }
  };
}

// src/agentManager.ts
function getProjectDirPath(cwd) {
  const workspacePath = cwd || vscode2.workspace.workspaceFolders?.[0]?.uri.fsPath || os7.homedir();
  const dirName = workspacePath.replace(/[^a-zA-Z0-9-]/g, "-");
  const projectDir = path9.join(os7.homedir(), ".claude", "projects", dirName);
  console.log(`[Pixel Agents] Terminal: Project dir: ${workspacePath} \u2192 ${dirName}`);
  if (!fs7.existsSync(projectDir)) {
    const projectsRoot = path9.join(os7.homedir(), ".claude", "projects");
    try {
      if (fs7.existsSync(projectsRoot)) {
        const candidates = fs7.readdirSync(projectsRoot);
        const lowerDirName = dirName.toLowerCase();
        const match = candidates.find((c) => c.toLowerCase() === lowerDirName);
        if (match && match !== dirName) {
          const matchedDir = path9.join(projectsRoot, match);
          console.log(
            `[Pixel Agents] Project dir not found, using case-insensitive match: ${dirName} \u2192 ${match}`
          );
          return matchedDir;
        }
        if (!match) {
          console.warn(
            `[Pixel Agents] Project dir does not exist: ${projectDir}. Available dirs (${candidates.length}): ${candidates.slice(0, 5).join(", ")}${candidates.length > 5 ? "..." : ""}`
          );
        }
      }
    } catch {
    }
  }
  return projectDir;
}
async function launchNewTerminal(nextAgentIdRef, nextTerminalIndexRef, agents, activeAgentIdRef, knownJsonlFiles, fileWatchers, pollingTimers, waitingTimers, permissionTimers, jsonlPollTimers, projectScanTimerRef, webview, persistAgents2, folderPath, bypassPermissions) {
  const folders = vscode2.workspace.workspaceFolders;
  const cwd = folderPath || folders?.[0]?.uri.fsPath || os7.homedir();
  const isMultiRoot = !!(folders && folders.length > 1);
  const idx = nextTerminalIndexRef.current++;
  const terminal = vscode2.window.createTerminal({
    name: `${TERMINAL_NAME_PREFIX} #${idx}`,
    cwd
  });
  terminal.show();
  const sessionId = crypto.randomUUID();
  const claudeCmd = bypassPermissions ? `claude --session-id ${sessionId} --dangerously-skip-permissions` : `claude --session-id ${sessionId}`;
  terminal.sendText(claudeCmd);
  const projectDir = getProjectDirPath(cwd);
  const expectedFile = path9.join(projectDir, `${sessionId}.jsonl`);
  knownJsonlFiles.add(expectedFile);
  const id = nextAgentIdRef.current++;
  const folderName = isMultiRoot && cwd ? path9.basename(cwd) : void 0;
  const agent = {
    id,
    sessionId,
    terminalRef: terminal,
    isExternal: false,
    projectDir,
    jsonlFile: expectedFile,
    fileOffset: 0,
    lineBuffer: "",
    activeToolIds: /* @__PURE__ */ new Set(),
    activeToolStatuses: /* @__PURE__ */ new Map(),
    activeToolNames: /* @__PURE__ */ new Map(),
    activeSubagentToolIds: /* @__PURE__ */ new Map(),
    activeSubagentToolNames: /* @__PURE__ */ new Map(),
    backgroundAgentToolIds: /* @__PURE__ */ new Set(),
    isWaiting: false,
    permissionSent: false,
    hadToolsInTurn: false,
    lastDataAt: 0,
    linesProcessed: 0,
    seenUnknownRecordTypes: /* @__PURE__ */ new Set(),
    folderName,
    hookDelivered: false,
    inputTokens: 0,
    outputTokens: 0
  };
  agents.set(id, agent);
  activeAgentIdRef.current = id;
  persistAgents2();
  console.log(`[Pixel Agents] Terminal: Agent ${id} - created for terminal ${terminal.name}`);
  webview?.postMessage({ type: "agentCreated", id, folderName });
  ensureProjectScan(
    projectDir,
    knownJsonlFiles,
    projectScanTimerRef,
    activeAgentIdRef,
    nextAgentIdRef,
    agents,
    fileWatchers,
    pollingTimers,
    waitingTimers,
    permissionTimers,
    webview,
    persistAgents2
  );
  const createdAt = Date.now();
  let pollCount = 0;
  console.log(`[Pixel Agents] Terminal: Agent ${id} - waiting for JSONL at ${agent.jsonlFile}`);
  const pollTimer = setInterval(() => {
    pollCount++;
    try {
      if (fs7.existsSync(agent.jsonlFile)) {
        console.log(
          `[Pixel Agents] Terminal: Agent ${id} - found JSONL file ${path9.basename(agent.jsonlFile)} (after ${pollCount}s)`
        );
        clearInterval(pollTimer);
        jsonlPollTimers.delete(id);
        startFileWatching(
          id,
          agent.jsonlFile,
          agents,
          fileWatchers,
          pollingTimers,
          waitingTimers,
          permissionTimers,
          webview
        );
        readNewLines(id, agents, waitingTimers, permissionTimers, webview);
      } else if (pollCount === 10) {
        const dirExists = fs7.existsSync(projectDir);
        let dirContents = "";
        if (dirExists) {
          try {
            const files = fs7.readdirSync(projectDir).filter((f) => f.endsWith(".jsonl"));
            dirContents = files.length > 0 ? `Dir has ${files.length} JSONL file(s): ${files.slice(0, 3).join(", ")}${files.length > 3 ? "..." : ""}` : "Dir exists but has no JSONL files";
          } catch {
            dirContents = "Dir exists but unreadable";
          }
        } else {
          dirContents = "Dir does not exist";
        }
        console.warn(
          `[Pixel Agents] Terminal: Agent ${id} - JSONL file not found after 10s. Expected: ${agent.jsonlFile}. ${dirContents}`
        );
      } else if (pollCount > 10) {
        try {
          const trackedFiles = new Set([...agents.values()].map((a) => path9.resolve(a.jsonlFile)));
          const candidates = fs7.readdirSync(projectDir).filter((f) => f.endsWith(".jsonl")).map((f) => {
            const full = path9.join(projectDir, f);
            return { file: full, mtime: fs7.statSync(full).mtimeMs };
          }).filter((c) => !trackedFiles.has(path9.resolve(c.file)) && c.mtime > createdAt).sort((a, b) => b.mtime - a.mtime);
          if (candidates.length > 0) {
            console.log(
              `[Pixel Agents] Terminal: Agent ${id} - /resume detected, reassigning to ${path9.basename(candidates[0].file)}`
            );
            clearInterval(pollTimer);
            jsonlPollTimers.delete(id);
            reassignAgentToFile(
              id,
              candidates[0].file,
              agents,
              fileWatchers,
              pollingTimers,
              waitingTimers,
              permissionTimers,
              webview,
              persistAgents2
            );
          }
        } catch {
        }
      }
    } catch {
    }
  }, JSONL_POLL_INTERVAL_MS);
  jsonlPollTimers.set(id, pollTimer);
}
function removeAgent(agentId, agents, fileWatchers, pollingTimers, waitingTimers, permissionTimers, jsonlPollTimers, persistAgents2) {
  const agent = agents.get(agentId);
  if (!agent) return;
  const jpTimer = jsonlPollTimers.get(agentId);
  if (jpTimer) {
    clearInterval(jpTimer);
  }
  jsonlPollTimers.delete(agentId);
  fileWatchers.get(agentId)?.close();
  fileWatchers.delete(agentId);
  const pt = pollingTimers.get(agentId);
  if (pt) {
    clearInterval(pt);
  }
  pollingTimers.delete(agentId);
  cancelWaitingTimer(agentId, waitingTimers);
  cancelPermissionTimer(agentId, permissionTimers);
  agents.delete(agentId);
  persistAgents2();
}
function persistAgents(agents, context) {
  const persisted = [];
  for (const agent of agents.values()) {
    persisted.push({
      id: agent.id,
      sessionId: agent.sessionId,
      terminalName: agent.terminalRef?.name ?? "",
      isExternal: agent.isExternal || void 0,
      jsonlFile: agent.jsonlFile,
      projectDir: agent.projectDir,
      folderName: agent.folderName,
      teamName: agent.teamName,
      agentName: agent.agentName,
      isTeamLead: agent.isTeamLead,
      leadAgentId: agent.leadAgentId,
      teamUsesTmux: agent.teamUsesTmux
    });
  }
  context.workspaceState.update(WORKSPACE_KEY_AGENTS, persisted);
}
function restoreAgents(context, nextAgentIdRef, nextTerminalIndexRef, agents, knownJsonlFiles, fileWatchers, pollingTimers, waitingTimers, permissionTimers, jsonlPollTimers, projectScanTimerRef, activeAgentIdRef, webview, doPersist) {
  const persisted = context.workspaceState.get(WORKSPACE_KEY_AGENTS, []);
  if (persisted.length === 0) return;
  const liveTerminals = vscode2.window.terminals;
  let maxId = 0;
  let maxIdx = 0;
  let restoredProjectDir = null;
  for (const p of persisted) {
    if (agents.has(p.id)) {
      knownJsonlFiles.add(p.jsonlFile);
      continue;
    }
    let terminal;
    const isExternal = p.isExternal ?? false;
    if (isExternal) {
      try {
        if (!fs7.existsSync(p.jsonlFile)) continue;
      } catch {
        continue;
      }
    } else {
      terminal = liveTerminals.find((t) => t.name === p.terminalName);
      if (!terminal) continue;
    }
    const agent = {
      id: p.id,
      sessionId: p.sessionId || path9.basename(p.jsonlFile, ".jsonl"),
      terminalRef: terminal,
      isExternal,
      projectDir: p.projectDir,
      jsonlFile: p.jsonlFile,
      fileOffset: 0,
      lineBuffer: "",
      activeToolIds: /* @__PURE__ */ new Set(),
      activeToolStatuses: /* @__PURE__ */ new Map(),
      activeToolNames: /* @__PURE__ */ new Map(),
      activeSubagentToolIds: /* @__PURE__ */ new Map(),
      activeSubagentToolNames: /* @__PURE__ */ new Map(),
      backgroundAgentToolIds: /* @__PURE__ */ new Set(),
      isWaiting: false,
      permissionSent: false,
      hadToolsInTurn: false,
      lastDataAt: 0,
      linesProcessed: 0,
      seenUnknownRecordTypes: /* @__PURE__ */ new Set(),
      folderName: p.folderName,
      hookDelivered: false,
      inputTokens: 0,
      outputTokens: 0,
      teamName: p.teamName,
      agentName: p.agentName,
      isTeamLead: p.isTeamLead,
      leadAgentId: p.leadAgentId,
      teamUsesTmux: p.teamUsesTmux
    };
    agents.set(p.id, agent);
    knownJsonlFiles.add(p.jsonlFile);
    if (isExternal) {
      console.log(
        `[Pixel Agents] Terminal: Agent ${p.id} - restored external \u2192 ${path9.basename(p.jsonlFile)}`
      );
    } else {
      console.log(
        `[Pixel Agents] Terminal: Agent ${p.id} - restored \u2192 terminal "${p.terminalName}"`
      );
    }
    if (p.id > maxId) maxId = p.id;
    const match = p.terminalName.match(/#(\d+)$/);
    if (match) {
      const idx = parseInt(match[1], 10);
      if (idx > maxIdx) maxIdx = idx;
    }
    restoredProjectDir = p.projectDir;
    try {
      if (fs7.existsSync(p.jsonlFile)) {
        const stat = fs7.statSync(p.jsonlFile);
        agent.fileOffset = stat.size;
        startFileWatching(
          p.id,
          p.jsonlFile,
          agents,
          fileWatchers,
          pollingTimers,
          waitingTimers,
          permissionTimers,
          webview
        );
      } else {
        const pollTimer = setInterval(() => {
          try {
            if (fs7.existsSync(agent.jsonlFile)) {
              console.log(`[Pixel Agents] Terminal: Agent ${p.id} - found JSONL file`);
              clearInterval(pollTimer);
              jsonlPollTimers.delete(p.id);
              const stat = fs7.statSync(agent.jsonlFile);
              agent.fileOffset = stat.size;
              startFileWatching(
                p.id,
                agent.jsonlFile,
                agents,
                fileWatchers,
                pollingTimers,
                waitingTimers,
                permissionTimers,
                webview
              );
            }
          } catch {
          }
        }, JSONL_POLL_INTERVAL_MS);
        jsonlPollTimers.set(p.id, pollTimer);
      }
    } catch {
    }
  }
  const restoredTerminalIds = [...agents.entries()].filter(([, a]) => !a.isExternal && a.terminalRef).map(([id]) => id);
  if (restoredTerminalIds.length > 0) {
    setTimeout(() => {
      for (const id of restoredTerminalIds) {
        const agent = agents.get(id);
        if (agent && !agent.isExternal && agent.linesProcessed === 0) {
          console.log(
            `[Pixel Agents] Terminal: Agent ${id} - removing restored agent, no data received`
          );
          agent.terminalRef?.dispose();
          removeAgent(
            id,
            agents,
            fileWatchers,
            pollingTimers,
            waitingTimers,
            permissionTimers,
            jsonlPollTimers,
            doPersist
          );
          webview?.postMessage({ type: "agentClosed", id });
        }
      }
    }, 1e4);
  }
  if (maxId >= nextAgentIdRef.current) {
    nextAgentIdRef.current = maxId + 1;
  }
  if (maxIdx >= nextTerminalIndexRef.current) {
    nextTerminalIndexRef.current = maxIdx + 1;
  }
  doPersist();
  if (restoredProjectDir) {
    ensureProjectScan(
      restoredProjectDir,
      knownJsonlFiles,
      projectScanTimerRef,
      activeAgentIdRef,
      nextAgentIdRef,
      agents,
      fileWatchers,
      pollingTimers,
      waitingTimers,
      permissionTimers,
      webview,
      doPersist
    );
  }
}
function sendExistingAgents(agents, context, webview) {
  if (!webview) return;
  const agentIds = [];
  for (const id of agents.keys()) {
    agentIds.push(id);
  }
  agentIds.sort((a, b) => a - b);
  const agentMeta = context.workspaceState.get(WORKSPACE_KEY_AGENT_SEATS, {});
  const folderNames = {};
  const externalAgents = {};
  for (const [id, agent] of agents) {
    if (agent.folderName) {
      folderNames[id] = agent.folderName;
    }
    if (agent.isExternal) {
      externalAgents[id] = true;
    }
  }
  console.log(
    `[Pixel Agents] sendExistingAgents: agents=${JSON.stringify(agentIds)}, meta=${JSON.stringify(agentMeta)}`
  );
  webview.postMessage({
    type: "existingAgents",
    agents: agentIds,
    agentMeta,
    folderNames,
    externalAgents
  });
}
function sendCurrentAgentStatuses(agents, webview) {
  if (!webview) return;
  for (const [agentId, agent] of agents) {
    for (const [toolId, status] of agent.activeToolStatuses) {
      const toolName = agent.activeToolNames.get(toolId) ?? "";
      webview.postMessage({
        type: "agentToolStart",
        id: agentId,
        toolId,
        status,
        toolName
      });
    }
    if (agent.isWaiting) {
      webview.postMessage({
        type: "agentStatus",
        id: agentId,
        status: "waiting"
      });
    }
    if (agent.teamName) {
      webview.postMessage({
        type: "agentTeamInfo",
        id: agentId,
        teamName: agent.teamName,
        agentName: agent.agentName,
        isTeamLead: agent.isTeamLead,
        leadAgentId: agent.leadAgentId,
        teamUsesTmux: agent.teamUsesTmux
      });
    }
    if (agent.inputTokens > 0 || agent.outputTokens > 0) {
      webview.postMessage({
        type: "agentTokenUsage",
        id: agentId,
        inputTokens: agent.inputTokens,
        outputTokens: agent.outputTokens
      });
    }
  }
}
function sendLayout(context, webview, defaultLayout) {
  if (!webview) return;
  const result = migrateAndLoadLayout(context, defaultLayout);
  webview.postMessage({
    type: "layoutLoaded",
    layout: result?.layout ?? null,
    wasReset: result?.wasReset ?? false
  });
}

// src/assetLoader.ts
var fs8 = __toESM(require("fs"));
var path10 = __toESM(require("path"));

// shared/assets/constants.ts
var PNG_ALPHA_THRESHOLD = 2;
var WALL_PIECE_WIDTH = 16;
var WALL_PIECE_HEIGHT = 32;
var WALL_GRID_COLS = 4;
var WALL_BITMASK_COUNT = 16;
var FLOOR_TILE_SIZE = 16;
var CHARACTER_DIRECTIONS = ["down", "up", "right"];
var CHAR_FRAME_W = 16;
var CHAR_FRAME_H = 32;
var CHAR_FRAMES_PER_ROW = 7;
var CHAR_COUNT = 6;

// shared/assets/manifestUtils.ts
function flattenManifest(node, inherited) {
  if (node.type === "asset") {
    const asset = node;
    const orientation = asset.orientation ?? inherited.orientation;
    const state = asset.state ?? inherited.state;
    return [
      {
        id: asset.id,
        name: inherited.name,
        label: inherited.name,
        category: inherited.category,
        file: asset.file,
        width: asset.width,
        height: asset.height,
        footprintW: asset.footprintW,
        footprintH: asset.footprintH,
        isDesk: inherited.category === "desks",
        canPlaceOnWalls: inherited.canPlaceOnWalls,
        canPlaceOnSurfaces: inherited.canPlaceOnSurfaces,
        backgroundTiles: inherited.backgroundTiles,
        groupId: inherited.groupId,
        ...orientation ? { orientation } : {},
        ...state ? { state } : {},
        ...asset.mirrorSide ? { mirrorSide: true } : {},
        ...inherited.rotationScheme ? { rotationScheme: inherited.rotationScheme } : {},
        ...inherited.animationGroup ? { animationGroup: inherited.animationGroup } : {},
        ...asset.frame !== void 0 ? { frame: asset.frame } : {}
      }
    ];
  }
  const group = node;
  const results = [];
  for (const member of group.members) {
    const childProps = { ...inherited };
    if (group.groupType === "rotation") {
      if (group.rotationScheme) {
        childProps.rotationScheme = group.rotationScheme;
      }
    }
    if (group.groupType === "state") {
      if (group.orientation) {
        childProps.orientation = group.orientation;
      }
      if (group.state) {
        childProps.state = group.state;
      }
    }
    if (group.groupType === "animation") {
      const orient = group.orientation ?? inherited.orientation ?? "";
      const st = group.state ?? inherited.state ?? "";
      childProps.animationGroup = `${inherited.groupId}_${orient}_${st}`.toUpperCase();
      if (group.state) {
        childProps.state = group.state;
      }
    }
    if (group.orientation && !childProps.orientation) {
      childProps.orientation = group.orientation;
    }
    results.push(...flattenManifest(member, childProps));
  }
  return results;
}

// shared/assets/pngDecoder.ts
var import_pngjs = __toESM(require_png());

// shared/assets/colorUtils.ts
function rgbaToHex(r, g, b, a) {
  if (a < PNG_ALPHA_THRESHOLD) return "";
  const rgb = `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`.toUpperCase();
  if (a >= 255) return rgb;
  return `${rgb}${a.toString(16).padStart(2, "0").toUpperCase()}`;
}

// shared/assets/pngDecoder.ts
function pngToSpriteData(pngBuffer, width, height) {
  try {
    const png = import_pngjs.PNG.sync.read(pngBuffer);
    if (png.width !== width || png.height !== height) {
      console.warn(
        `PNG dimensions mismatch: expected ${width}\xD7${height}, got ${png.width}\xD7${png.height}`
      );
    }
    const sprite = [];
    const data = png.data;
    for (let y = 0; y < height; y++) {
      const row = [];
      for (let x = 0; x < width; x++) {
        const pixelIndex = (y * png.width + x) * 4;
        const r = data[pixelIndex];
        const g = data[pixelIndex + 1];
        const b = data[pixelIndex + 2];
        const a = data[pixelIndex + 3];
        row.push(rgbaToHex(r, g, b, a));
      }
      sprite.push(row);
    }
    return sprite;
  } catch (err) {
    console.warn(`Failed to parse PNG: ${err instanceof Error ? err.message : err}`);
    const sprite = [];
    for (let y = 0; y < height; y++) {
      sprite.push(new Array(width).fill(""));
    }
    return sprite;
  }
}
function parseWallPng(pngBuffer) {
  const png = import_pngjs.PNG.sync.read(pngBuffer);
  const sprites = [];
  for (let mask = 0; mask < WALL_BITMASK_COUNT; mask++) {
    const ox = mask % WALL_GRID_COLS * WALL_PIECE_WIDTH;
    const oy = Math.floor(mask / WALL_GRID_COLS) * WALL_PIECE_HEIGHT;
    const sprite = [];
    for (let r = 0; r < WALL_PIECE_HEIGHT; r++) {
      const row = [];
      for (let c = 0; c < WALL_PIECE_WIDTH; c++) {
        const idx = ((oy + r) * png.width + (ox + c)) * 4;
        const rv = png.data[idx];
        const gv = png.data[idx + 1];
        const bv = png.data[idx + 2];
        const av = png.data[idx + 3];
        row.push(rgbaToHex(rv, gv, bv, av));
      }
      sprite.push(row);
    }
    sprites.push(sprite);
  }
  return sprites;
}
function decodeCharacterPng(pngBuffer) {
  const png = import_pngjs.PNG.sync.read(pngBuffer);
  const charData = { down: [], up: [], right: [] };
  for (let dirIdx = 0; dirIdx < CHARACTER_DIRECTIONS.length; dirIdx++) {
    const dir = CHARACTER_DIRECTIONS[dirIdx];
    const rowOffsetY = dirIdx * CHAR_FRAME_H;
    const frames = [];
    for (let f = 0; f < CHAR_FRAMES_PER_ROW; f++) {
      const sprite = [];
      const frameOffsetX = f * CHAR_FRAME_W;
      for (let y = 0; y < CHAR_FRAME_H; y++) {
        const row = [];
        for (let x = 0; x < CHAR_FRAME_W; x++) {
          const idx = ((rowOffsetY + y) * png.width + (frameOffsetX + x)) * 4;
          const r = png.data[idx];
          const g = png.data[idx + 1];
          const b = png.data[idx + 2];
          const a = png.data[idx + 3];
          row.push(rgbaToHex(r, g, b, a));
        }
        sprite.push(row);
      }
      frames.push(sprite);
    }
    charData[dir] = frames;
  }
  return charData;
}
function decodeFloorPng(pngBuffer) {
  return pngToSpriteData(pngBuffer, FLOOR_TILE_SIZE, FLOOR_TILE_SIZE);
}

// src/assetLoader.ts
function mergeLoadedAssets(a, b) {
  const bIds = new Set(b.catalog.map((item) => item.id));
  const dedupedA = a.catalog.filter((item) => !bIds.has(item.id));
  return {
    catalog: [...dedupedA, ...b.catalog],
    sprites: new Map([...a.sprites, ...b.sprites])
  };
}
async function loadFurnitureAssets(workspaceRoot) {
  try {
    console.log(`[AssetLoader] workspaceRoot received: "${workspaceRoot}"`);
    const furnitureDir = path10.join(workspaceRoot, "assets", "furniture");
    console.log(`[AssetLoader] Scanning furniture directory: ${furnitureDir}`);
    if (!fs8.existsSync(furnitureDir)) {
      console.log("\u2139\uFE0F  No furniture directory found at:", furnitureDir);
      return null;
    }
    const entries = fs8.readdirSync(furnitureDir, { withFileTypes: true });
    const dirs = entries.filter((e) => e.isDirectory());
    if (dirs.length === 0) {
      console.log("\u2139\uFE0F  No furniture subdirectories found");
      return null;
    }
    console.log(`\u{1F4E6} Found ${dirs.length} furniture folders`);
    const catalog = [];
    const sprites = /* @__PURE__ */ new Map();
    for (const dir of dirs) {
      const itemDir = path10.join(furnitureDir, dir.name);
      const manifestPath = path10.join(itemDir, "manifest.json");
      if (!fs8.existsSync(manifestPath)) {
        console.warn(`  \u26A0\uFE0F  No manifest.json in ${dir.name}`);
        continue;
      }
      try {
        const manifestContent = fs8.readFileSync(manifestPath, "utf-8");
        const manifest = JSON.parse(manifestContent);
        const inherited = {
          groupId: manifest.id,
          name: manifest.name,
          category: manifest.category,
          canPlaceOnWalls: manifest.canPlaceOnWalls,
          canPlaceOnSurfaces: manifest.canPlaceOnSurfaces,
          backgroundTiles: manifest.backgroundTiles
        };
        let assets;
        if (manifest.type === "asset") {
          assets = [
            {
              id: manifest.id,
              name: manifest.name,
              label: manifest.name,
              category: manifest.category,
              file: manifest.file ?? `${manifest.id}.png`,
              width: manifest.width,
              height: manifest.height,
              footprintW: manifest.footprintW,
              footprintH: manifest.footprintH,
              isDesk: manifest.category === "desks",
              canPlaceOnWalls: manifest.canPlaceOnWalls,
              canPlaceOnSurfaces: manifest.canPlaceOnSurfaces,
              backgroundTiles: manifest.backgroundTiles,
              groupId: manifest.id
            }
          ];
        } else {
          if (manifest.rotationScheme) {
            inherited.rotationScheme = manifest.rotationScheme;
          }
          const rootGroup = {
            type: "group",
            groupType: manifest.groupType,
            rotationScheme: manifest.rotationScheme,
            members: manifest.members
          };
          assets = flattenManifest(rootGroup, inherited);
        }
        for (const asset of assets) {
          try {
            const assetPath = path10.join(itemDir, asset.file);
            const resolvedAsset = path10.resolve(assetPath);
            const resolvedDir = path10.resolve(itemDir);
            if (!resolvedAsset.startsWith(resolvedDir + path10.sep) && resolvedAsset !== resolvedDir) {
              console.warn(
                `  [AssetLoader] Skipping asset with path outside directory: ${asset.file}`
              );
              continue;
            }
            if (!fs8.existsSync(assetPath)) {
              console.warn(`  \u26A0\uFE0F  Asset file not found: ${asset.file} in ${dir.name}`);
              continue;
            }
            const pngBuffer = fs8.readFileSync(assetPath);
            const spriteData = pngToSpriteData(pngBuffer, asset.width, asset.height);
            sprites.set(asset.id, spriteData);
          } catch (err) {
            console.warn(
              `  \u26A0\uFE0F  Error loading ${asset.id}: ${err instanceof Error ? err.message : err}`
            );
          }
        }
        catalog.push(...assets);
      } catch (err) {
        console.warn(
          `  \u26A0\uFE0F  Error processing ${dir.name}: ${err instanceof Error ? err.message : err}`
        );
      }
    }
    console.log(`  \u2713 Loaded ${sprites.size} / ${catalog.length} assets`);
    console.log(`[AssetLoader] \u2705 Successfully loaded ${sprites.size} furniture sprites`);
    return { catalog, sprites };
  } catch (err) {
    console.error(
      `[AssetLoader] \u274C Error loading furniture assets: ${err instanceof Error ? err.message : err}`
    );
    return null;
  }
}
function loadDefaultLayout(assetsRoot) {
  const assetsDir = path10.join(assetsRoot, "assets");
  try {
    let bestRevision = 0;
    let bestPath = null;
    if (fs8.existsSync(assetsDir)) {
      for (const file of fs8.readdirSync(assetsDir)) {
        const match = /^default-layout-(\d+)\.json$/.exec(file);
        if (match) {
          const rev = parseInt(match[1], 10);
          if (rev > bestRevision) {
            bestRevision = rev;
            bestPath = path10.join(assetsDir, file);
          }
        }
      }
    }
    if (!bestPath) {
      const fallback = path10.join(assetsDir, "default-layout.json");
      if (fs8.existsSync(fallback)) {
        bestPath = fallback;
      }
    }
    if (!bestPath) {
      console.log("[AssetLoader] No default layout found in:", assetsDir);
      return null;
    }
    const content = fs8.readFileSync(bestPath, "utf-8");
    const layout = JSON.parse(content);
    if (bestRevision > 0 && !layout[LAYOUT_REVISION_KEY]) {
      layout[LAYOUT_REVISION_KEY] = bestRevision;
    }
    console.log(
      `[AssetLoader] Loaded default layout (${layout.cols}\xD7${layout.rows}, revision ${layout[LAYOUT_REVISION_KEY] ?? 0}) from ${path10.basename(bestPath)}`
    );
    return layout;
  } catch (err) {
    console.error(
      `[AssetLoader] Error loading default layout: ${err instanceof Error ? err.message : err}`
    );
    return null;
  }
}
async function loadWallTiles(assetsRoot) {
  try {
    const wallsDir = path10.join(assetsRoot, "assets", "walls");
    if (!fs8.existsSync(wallsDir)) {
      console.log("[AssetLoader] No walls/ directory found at:", wallsDir);
      return null;
    }
    console.log("[AssetLoader] Loading wall tiles from:", wallsDir);
    const entries = fs8.readdirSync(wallsDir);
    const wallFiles = [];
    for (const entry of entries) {
      const match = /^wall_(\d+)\.png$/i.exec(entry);
      if (match) {
        wallFiles.push({ index: parseInt(match[1], 10), filename: entry });
      }
    }
    if (wallFiles.length === 0) {
      console.log("[AssetLoader] No wall_N.png files found in walls/");
      return null;
    }
    wallFiles.sort((a, b) => a.index - b.index);
    const sets = [];
    for (const { filename } of wallFiles) {
      const filePath = path10.join(wallsDir, filename);
      const pngBuffer = fs8.readFileSync(filePath);
      const sprites = parseWallPng(pngBuffer);
      sets.push(sprites);
    }
    console.log(
      `[AssetLoader] \u2705 Loaded ${sets.length} wall tile set(s) (${sets.length * WALL_BITMASK_COUNT} pieces total)`
    );
    return { sets };
  } catch (err) {
    console.error(
      `[AssetLoader] \u274C Error loading wall tiles: ${err instanceof Error ? err.message : err}`
    );
    return null;
  }
}
function sendWallTilesToWebview(webview, wallTiles) {
  webview.postMessage({
    type: "wallTilesLoaded",
    sets: wallTiles.sets
  });
  console.log(`\u{1F4E4} Sent ${wallTiles.sets.length} wall tile set(s) to webview`);
}
async function loadFloorTiles(assetsRoot) {
  try {
    const floorsDir = path10.join(assetsRoot, "assets", "floors");
    if (!fs8.existsSync(floorsDir)) {
      console.log("[AssetLoader] No floors/ directory found at:", floorsDir);
      return null;
    }
    console.log("[AssetLoader] Loading floor tiles from:", floorsDir);
    const entries = fs8.readdirSync(floorsDir);
    const floorFiles = [];
    for (const entry of entries) {
      const match = /^floor_(\d+)\.png$/i.exec(entry);
      if (match) {
        floorFiles.push({ index: parseInt(match[1], 10), filename: entry });
      }
    }
    if (floorFiles.length === 0) {
      console.log("[AssetLoader] No floor_N.png files found in floors/");
      return null;
    }
    floorFiles.sort((a, b) => a.index - b.index);
    const sprites = [];
    for (const { filename } of floorFiles) {
      const filePath = path10.join(floorsDir, filename);
      const pngBuffer = fs8.readFileSync(filePath);
      const sprite = decodeFloorPng(pngBuffer);
      sprites.push(sprite);
    }
    console.log(`[AssetLoader] \u2705 Loaded ${sprites.length} floor tile patterns from floors/`);
    return { sprites };
  } catch (err) {
    console.error(
      `[AssetLoader] \u274C Error loading floor tiles: ${err instanceof Error ? err.message : err}`
    );
    return null;
  }
}
function sendFloorTilesToWebview(webview, floorTiles) {
  webview.postMessage({
    type: "floorTilesLoaded",
    sprites: floorTiles.sprites
  });
  console.log(`\u{1F4E4} Sent ${floorTiles.sprites.length} floor tile patterns to webview`);
}
function mergeCharacterSprites(a, b) {
  return { characters: [...a.characters, ...b.characters] };
}
async function loadCharacterSprites(assetsRoot) {
  try {
    const charDir = path10.join(assetsRoot, "assets", "characters");
    const characters = [];
    for (let ci = 0; ci < CHAR_COUNT; ci++) {
      const filePath = path10.join(charDir, `char_${ci}.png`);
      if (!fs8.existsSync(filePath)) {
        console.log(`[AssetLoader] No character sprite found at: ${filePath}`);
        return null;
      }
      const pngBuffer = fs8.readFileSync(filePath);
      characters.push(decodeCharacterPng(pngBuffer));
    }
    console.log(
      `[AssetLoader] \u2705 Loaded ${characters.length} character sprites (${CHAR_FRAMES_PER_ROW} frames \xD7 3 directions each)`
    );
    return { characters };
  } catch (err) {
    console.error(
      `[AssetLoader] \u274C Error loading character sprites: ${err instanceof Error ? err.message : err}`
    );
    return null;
  }
}
async function loadExternalCharacterSprites(externalRoot) {
  try {
    const charDir = path10.join(externalRoot, "assets", "characters");
    if (!fs8.existsSync(charDir)) {
      return null;
    }
    const entries = fs8.readdirSync(charDir);
    const charFiles = [];
    for (const entry of entries) {
      const match = /^char_(\d+)\.png$/i.exec(entry);
      if (match) {
        charFiles.push({ index: parseInt(match[1], 10), filename: entry });
      }
    }
    if (charFiles.length === 0) {
      return null;
    }
    charFiles.sort((a, b) => a.index - b.index);
    const characters = [];
    for (const { filename } of charFiles) {
      const filePath = path10.join(charDir, filename);
      const resolvedFile = path10.resolve(filePath);
      const resolvedDir = path10.resolve(charDir);
      if (!resolvedFile.startsWith(resolvedDir + path10.sep) && resolvedFile !== resolvedDir) {
        console.warn(`  [AssetLoader] Skipping character with path outside directory: ${filename}`);
        continue;
      }
      try {
        const pngBuffer = fs8.readFileSync(filePath);
        characters.push(decodeCharacterPng(pngBuffer));
      } catch (err) {
        console.warn(
          `  [AssetLoader] \u26A0\uFE0F  Error loading character ${filename}: ${err instanceof Error ? err.message : err}`
        );
      }
    }
    if (characters.length === 0) {
      return null;
    }
    console.log(
      `[AssetLoader] \u2705 Loaded ${characters.length} external character sprites from ${externalRoot}`
    );
    return { characters };
  } catch (err) {
    console.error(
      `[AssetLoader] \u274C Error loading external character sprites: ${err instanceof Error ? err.message : err}`
    );
    return null;
  }
}
function sendCharacterSpritesToWebview(webview, charSprites) {
  webview.postMessage({
    type: "characterSpritesLoaded",
    characters: charSprites.characters
  });
  console.log(`\u{1F4E4} Sent ${charSprites.characters.length} character sprites to webview`);
}
function sendAssetsToWebview(webview, assets) {
  if (!assets) {
    console.log("[AssetLoader] \u26A0\uFE0F  No assets to send");
    return;
  }
  console.log("[AssetLoader] Converting sprites Map to object...");
  const spritesObj = {};
  for (const [id, spriteData] of assets.sprites) {
    spritesObj[id] = spriteData;
  }
  console.log(
    `[AssetLoader] Posting furnitureAssetsLoaded message with ${assets.catalog.length} assets`
  );
  webview.postMessage({
    type: "furnitureAssetsLoaded",
    catalog: assets.catalog,
    sprites: spritesObj
  });
  console.log(`\u{1F4E4} Sent ${assets.catalog.length} furniture assets to webview`);
}

// src/configPersistence.ts
var fs9 = __toESM(require("fs"));
var os8 = __toESM(require("os"));
var path11 = __toESM(require("path"));
var DEFAULT_CONFIG = {
  externalAssetDirectories: []
};
function getConfigFilePath() {
  return path11.join(os8.homedir(), LAYOUT_FILE_DIR, CONFIG_FILE_NAME);
}
function readConfig() {
  const filePath = getConfigFilePath();
  try {
    if (!fs9.existsSync(filePath)) return { ...DEFAULT_CONFIG };
    const raw = fs9.readFileSync(filePath, "utf-8");
    const parsed = JSON.parse(raw);
    return {
      externalAssetDirectories: Array.isArray(parsed.externalAssetDirectories) ? parsed.externalAssetDirectories.filter((d) => typeof d === "string") : []
    };
  } catch (err) {
    console.error("[Pixel Agents] Failed to read config file:", err);
    return { ...DEFAULT_CONFIG };
  }
}
function writeConfig(config) {
  const filePath = getConfigFilePath();
  const dir = path11.dirname(filePath);
  try {
    if (!fs9.existsSync(dir)) {
      fs9.mkdirSync(dir, { recursive: true });
    }
    const json = JSON.stringify(config, null, 2);
    const tmpPath = filePath + ".tmp";
    fs9.writeFileSync(tmpPath, json, "utf-8");
    fs9.renameSync(tmpPath, filePath);
  } catch (err) {
    console.error("[Pixel Agents] Failed to write config file:", err);
  }
}

// src/PixelAgentsViewProvider.ts
var PixelAgentsViewProvider = class {
  constructor(context) {
    this.context = context;
    this.initHooks();
  }
  context;
  nextAgentId = { current: 1 };
  nextTerminalIndex = { current: 1 };
  agents = /* @__PURE__ */ new Map();
  webviewView;
  // Per-agent timers
  fileWatchers = /* @__PURE__ */ new Map();
  pollingTimers = /* @__PURE__ */ new Map();
  waitingTimers = /* @__PURE__ */ new Map();
  jsonlPollTimers = /* @__PURE__ */ new Map();
  permissionTimers = /* @__PURE__ */ new Map();
  // /clear detection: project-level scan for new JSONL files
  activeAgentId = { current: null };
  knownJsonlFiles = /* @__PURE__ */ new Set();
  projectScanTimer = { current: null };
  // External session detection (VS Code extension panel, etc.)
  externalScanTimer = null;
  staleCheckTimer = null;
  // Global session scanning (opt-in "Watch All Sessions" toggle)
  watchAllSessions = { current: false };
  // Hooks enabled state (mutable ref for passing to scanners)
  hooksEnabled = { current: true };
  globalDismissedFiles = /* @__PURE__ */ new Set();
  // Bundled default layout (loaded from assets/default-layout.json)
  defaultLayout = null;
  // Root path of bundled assets (set once on first load)
  assetsRoot = null;
  // Cross-window layout sync
  layoutWatcher = null;
  // Pixel Agents Server (hook event reception)
  pixelAgentsServer = null;
  // ServerConfig is not stored as a field; use this.pixelAgentsServer?.getConfig() if needed.
  hookEventHandler = null;
  get extensionUri() {
    return this.context.extensionUri;
  }
  get webview() {
    return this.webviewView?.webview;
  }
  persistAgents = () => {
    persistAgents(this.agents, this.context);
  };
  initHooks() {
    this.hookEventHandler = new HookEventHandler(
      this.agents,
      this.waitingTimers,
      this.permissionTimers,
      () => this.webview,
      claudeProvider,
      this.watchAllSessions
    );
    if (claudeProvider.team) {
      setTeamProvider(claudeProvider.team);
    }
    setHookProvider(claudeProvider);
    setTeammateRemovalCallback((id) => this.removeTeammate(id, "team-config"));
    this.hookEventHandler.setLifecycleCallbacks({
      onExternalSessionDetected: (sessionId, transcriptPath, cwd) => {
        const projectDir = transcriptPath ? path12.dirname(transcriptPath) : cwd;
        if (!isTrackedProjectDir(projectDir) && !this.watchAllSessions.current) {
          return;
        }
        adoptExternalSessionFromHook(
          sessionId,
          transcriptPath,
          cwd,
          this.knownJsonlFiles,
          this.nextAgentId,
          this.agents,
          this.fileWatchers,
          this.pollingTimers,
          this.waitingTimers,
          this.permissionTimers,
          this.webview,
          this.persistAgents,
          (agent) => this.registerAgentHook(agent)
        );
      },
      onSessionClear: (agentId, newSessionId, newTranscriptPath) => {
        if (newTranscriptPath) {
          this.knownJsonlFiles.add(newTranscriptPath);
          reassignAgentToFile(
            agentId,
            newTranscriptPath,
            this.agents,
            this.fileWatchers,
            this.pollingTimers,
            this.waitingTimers,
            this.permissionTimers,
            this.webview,
            this.persistAgents
          );
        }
        const agent = this.agents.get(agentId);
        if (agent) {
          this.unregisterAgentHook(agent);
          agent.sessionId = newSessionId;
          this.registerAgentHook(agent);
        }
      },
      onSessionResume: (transcriptPath) => {
        dismissedJsonlFiles.delete(transcriptPath);
        seededMtimes.delete(transcriptPath);
        this.knownJsonlFiles.delete(transcriptPath);
      },
      onTeammateDetected: (parentAgentId, sessionId, _agentType) => {
        const parentAgent = this.agents.get(parentAgentId);
        if (!parentAgent) return;
        scanForTeammateFiles(
          parentAgent.projectDir,
          sessionId,
          parentAgentId,
          this.nextAgentId,
          this.agents,
          this.fileWatchers,
          this.pollingTimers,
          this.waitingTimers,
          this.permissionTimers,
          this.webview,
          this.persistAgents,
          (agent) => this.registerAgentHook(agent)
        );
      },
      onTeammateRemoved: (teammateAgentId) => {
        this.removeTeammate(teammateAgentId, "hooks");
      },
      onSessionEnd: (agentId) => {
        const agent = this.agents.get(agentId);
        if (!agent) return;
        seededMtimes.delete(agent.jsonlFile);
        dismissedJsonlFiles.set(agent.jsonlFile, Date.now());
        if (agent.isTeamLead) {
          this.removeTeammates(agentId);
        }
        if (agent.isExternal) {
          this.unregisterAgentHook(agent);
          removeAgent(
            agentId,
            this.agents,
            this.fileWatchers,
            this.pollingTimers,
            this.waitingTimers,
            this.permissionTimers,
            this.jsonlPollTimers,
            this.persistAgents
          );
          this.webview?.postMessage({ type: "agentClosed", id: agentId });
        }
      }
    });
    this.pixelAgentsServer = new PixelAgentsServer();
    this.pixelAgentsServer.onHookEvent((providerId, event) => {
      this.hookEventHandler?.handleEvent(providerId, event);
    });
    this.pixelAgentsServer.start().then((config) => {
      const hooksEnabled = this.context.globalState.get(GLOBAL_KEY_HOOKS_ENABLED, true);
      this.hooksEnabled.current = hooksEnabled;
      if (hooksEnabled) {
        installHooks();
        copyHookScript(this.context.extensionPath);
      }
      console.log(`[Pixel Agents] Server: ready on port ${config.port}`);
    }).catch((e) => {
      console.error(`[Pixel Agents] Failed to start server: ${e}`);
    });
  }
  /** Remove all teammates of a lead agent */
  /** Remove a single teammate agent (used by both hook callback and team config polling). */
  removeTeammate(teammateAgentId, source) {
    const agent = this.agents.get(teammateAgentId);
    if (!agent) return;
    console.log(`[Pixel Agents] Removing teammate ${teammateAgentId} (source: ${source})`);
    dismissedJsonlFiles.set(agent.jsonlFile, Date.now());
    this.unregisterAgentHook(agent);
    removeAgent(
      teammateAgentId,
      this.agents,
      this.fileWatchers,
      this.pollingTimers,
      this.waitingTimers,
      this.permissionTimers,
      this.jsonlPollTimers,
      this.persistAgents
    );
    this.webview?.postMessage({ type: "agentClosed", id: teammateAgentId });
  }
  removeTeammates(leadId) {
    const teammates = [];
    for (const [id, agent] of this.agents) {
      if (agent.leadAgentId === leadId) {
        teammates.push(id);
      }
    }
    for (const id of teammates) {
      const agent = this.agents.get(id);
      if (agent) {
        console.log(`[Pixel Agents] Removing teammate ${id} (lead ${leadId} closed)`);
        dismissedJsonlFiles.set(agent.jsonlFile, Date.now());
        this.unregisterAgentHook(agent);
        removeAgent(
          id,
          this.agents,
          this.fileWatchers,
          this.pollingTimers,
          this.waitingTimers,
          this.permissionTimers,
          this.jsonlPollTimers,
          this.persistAgents
        );
        this.webview?.postMessage({ type: "agentClosed", id });
      }
    }
  }
  /** Register an agent with the hook event handler for session->agent mapping.
   *  hookDelivered is NOT set here. It is set only in hookEventHandler.handleEvent()
   *  when an actual hook event arrives, preserving heuristic fallback for agents
   *  where hooks aren't working (older Claude, hooks not installed, etc.) */
  registerAgentHook(agent) {
    this.hookEventHandler?.registerAgent(agent.sessionId, agent.id);
  }
  /** Unregister an agent from the hook event handler */
  unregisterAgentHook(agent) {
    this.hookEventHandler?.unregisterAgent(agent.sessionId);
  }
  resolveWebviewView(webviewView) {
    this.webviewView = webviewView;
    webviewView.webview.options = { enableScripts: true };
    webviewView.webview.html = getWebviewContent(webviewView.webview, this.extensionUri);
    webviewView.webview.onDidReceiveMessage(async (message) => {
      if (message.type === "openClaude") {
        const prevAgentIds = new Set(this.agents.keys());
        await launchNewTerminal(
          this.nextAgentId,
          this.nextTerminalIndex,
          this.agents,
          this.activeAgentId,
          this.knownJsonlFiles,
          this.fileWatchers,
          this.pollingTimers,
          this.waitingTimers,
          this.permissionTimers,
          this.jsonlPollTimers,
          this.projectScanTimer,
          this.webview,
          this.persistAgents,
          message.folderPath,
          message.bypassPermissions
        );
        for (const [id, agent] of this.agents) {
          if (!prevAgentIds.has(id)) {
            this.registerAgentHook(agent);
          }
        }
      } else if (message.type === "focusAgent") {
        const agent = this.agents.get(message.id);
        if (agent) {
          if (agent.terminalRef) {
            agent.terminalRef.show();
          } else if (agent.leadAgentId !== void 0) {
            const lead = this.agents.get(agent.leadAgentId);
            if (lead?.terminalRef) {
              lead.terminalRef.show();
            }
          }
        }
      } else if (message.type === "closeAgent") {
        const agent = this.agents.get(message.id);
        if (agent) {
          if (agent.terminalRef) {
            agent.terminalRef.dispose();
          } else {
            dismissedJsonlFiles.set(agent.jsonlFile, Date.now());
            removeAgent(
              message.id,
              this.agents,
              this.fileWatchers,
              this.pollingTimers,
              this.waitingTimers,
              this.permissionTimers,
              this.jsonlPollTimers,
              this.persistAgents
            );
            webviewView.webview.postMessage({ type: "agentClosed", id: message.id });
          }
        }
      } else if (message.type === "saveAgentSeats") {
        console.log(`[Pixel Agents] State: saveAgentSeats:`, JSON.stringify(message.seats));
        this.context.workspaceState.update(WORKSPACE_KEY_AGENT_SEATS, message.seats);
      } else if (message.type === "saveLayout") {
        this.layoutWatcher?.markOwnWrite();
        writeLayoutToFile(message.layout);
      } else if (message.type === "setSoundEnabled") {
        this.context.globalState.update(GLOBAL_KEY_SOUND_ENABLED, message.enabled);
      } else if (message.type === "setLastSeenVersion") {
        this.context.globalState.update(GLOBAL_KEY_LAST_SEEN_VERSION, message.version);
      } else if (message.type === "setAlwaysShowLabels") {
        this.context.globalState.update(GLOBAL_KEY_ALWAYS_SHOW_LABELS, message.enabled);
      } else if (message.type === "setHooksEnabled") {
        const enabled = message.enabled;
        this.context.globalState.update(GLOBAL_KEY_HOOKS_ENABLED, enabled);
        this.hooksEnabled.current = enabled;
        if (enabled) {
          installHooks();
          copyHookScript(this.context.extensionPath);
          console.log("[Pixel Agents] Hooks enabled by user");
        } else {
          uninstallHooks();
          console.log("[Pixel Agents] Hooks disabled by user");
        }
      } else if (message.type === "setHooksInfoShown") {
        this.context.globalState.update(GLOBAL_KEY_HOOKS_INFO_SHOWN, true);
      } else if (message.type === "setWatchAllSessions") {
        const enabled = message.enabled;
        this.context.globalState.update(GLOBAL_KEY_WATCH_ALL_SESSIONS, enabled);
        this.watchAllSessions.current = enabled;
        if (enabled) {
          for (const file of this.globalDismissedFiles) {
            dismissedJsonlFiles.delete(file);
          }
          this.globalDismissedFiles.clear();
        } else {
          const workspaceDirs = /* @__PURE__ */ new Set();
          for (const folder of vscode3.workspace.workspaceFolders ?? []) {
            const dir = getProjectDirPath(folder.uri.fsPath);
            if (dir) workspaceDirs.add(dir);
          }
          const toRemove = [];
          for (const [id, agent] of this.agents) {
            if (agent.isExternal && !workspaceDirs.has(agent.projectDir)) {
              toRemove.push(id);
            }
          }
          for (const id of toRemove) {
            const agent = this.agents.get(id);
            if (agent) {
              dismissedJsonlFiles.set(agent.jsonlFile, Date.now());
              this.globalDismissedFiles.add(agent.jsonlFile);
              this.knownJsonlFiles.delete(agent.jsonlFile);
            }
            removeAgent(
              id,
              this.agents,
              this.fileWatchers,
              this.pollingTimers,
              this.waitingTimers,
              this.permissionTimers,
              this.jsonlPollTimers,
              this.persistAgents
            );
            this.webview?.postMessage({ type: "agentClosed", id });
          }
        }
      } else if (message.type === "webviewReady") {
        restoreAgents(
          this.context,
          this.nextAgentId,
          this.nextTerminalIndex,
          this.agents,
          this.knownJsonlFiles,
          this.fileWatchers,
          this.pollingTimers,
          this.waitingTimers,
          this.permissionTimers,
          this.jsonlPollTimers,
          this.projectScanTimer,
          this.activeAgentId,
          this.webview,
          this.persistAgents
        );
        for (const agent of this.agents.values()) {
          this.registerAgentHook(agent);
        }
        const soundEnabled = this.context.globalState.get(GLOBAL_KEY_SOUND_ENABLED, true);
        const lastSeenVersion = this.context.globalState.get(
          GLOBAL_KEY_LAST_SEEN_VERSION,
          ""
        );
        const extensionVersion = this.context.extension.packageJSON.version ?? "";
        const watchAllSessions = this.context.globalState.get(
          GLOBAL_KEY_WATCH_ALL_SESSIONS,
          false
        );
        const alwaysShowLabels = this.context.globalState.get(
          GLOBAL_KEY_ALWAYS_SHOW_LABELS,
          false
        );
        this.watchAllSessions.current = watchAllSessions;
        const hooksEnabled = this.context.globalState.get(GLOBAL_KEY_HOOKS_ENABLED, true);
        const hooksInfoShown = this.context.globalState.get(
          GLOBAL_KEY_HOOKS_INFO_SHOWN,
          false
        );
        const config = readConfig();
        this.webview?.postMessage({
          type: "settingsLoaded",
          soundEnabled,
          lastSeenVersion,
          extensionVersion,
          watchAllSessions,
          alwaysShowLabels,
          hooksEnabled,
          hooksInfoShown,
          externalAssetDirectories: config.externalAssetDirectories
        });
        const wsFolders = vscode3.workspace.workspaceFolders;
        if (wsFolders && wsFolders.length > 1) {
          this.webview?.postMessage({
            type: "workspaceFolders",
            folders: wsFolders.map((f) => ({ name: f.name, path: f.uri.fsPath }))
          });
        }
        const projectDir = getProjectDirPath();
        const workspaceRoot = vscode3.workspace.workspaceFolders?.[0]?.uri.fsPath;
        console.log(`[Pixel Agents] Debug: Platform: ${process.platform}, arch: ${process.arch}`);
        console.log("[Extension] workspaceRoot:", workspaceRoot);
        console.log("[Extension] projectDir:", projectDir);
        ensureProjectScan(
          projectDir,
          this.knownJsonlFiles,
          this.projectScanTimer,
          this.activeAgentId,
          this.nextAgentId,
          this.agents,
          this.fileWatchers,
          this.pollingTimers,
          this.waitingTimers,
          this.permissionTimers,
          this.webview,
          this.persistAgents,
          (agent) => this.registerAgentHook(agent),
          this.hooksEnabled
        );
        if (!this.externalScanTimer) {
          this.externalScanTimer = startExternalSessionScanning(
            projectDir,
            this.knownJsonlFiles,
            this.nextAgentId,
            this.agents,
            this.fileWatchers,
            this.pollingTimers,
            this.waitingTimers,
            this.permissionTimers,
            this.jsonlPollTimers,
            this.webview,
            this.persistAgents,
            this.watchAllSessions,
            this.hooksEnabled
          );
          if (wsFolders && wsFolders.length > 1) {
            for (const folder of wsFolders) {
              const folderProjectDir = getProjectDirPath(folder.uri.fsPath);
              if (folderProjectDir && folderProjectDir !== projectDir) {
                console.log(
                  `[Pixel Agents] Registering additional project dir: ${folderProjectDir}`
                );
                ensureProjectScan(
                  folderProjectDir,
                  this.knownJsonlFiles,
                  this.projectScanTimer,
                  this.activeAgentId,
                  this.nextAgentId,
                  this.agents,
                  this.fileWatchers,
                  this.pollingTimers,
                  this.waitingTimers,
                  this.permissionTimers,
                  this.webview,
                  this.persistAgents,
                  void 0,
                  this.hooksEnabled
                );
              }
            }
          }
        }
        if (!this.staleCheckTimer) {
          this.staleCheckTimer = startStaleExternalAgentCheck(
            this.agents,
            this.knownJsonlFiles,
            this.fileWatchers,
            this.pollingTimers,
            this.waitingTimers,
            this.permissionTimers,
            this.jsonlPollTimers,
            this.webview,
            this.persistAgents,
            this.hooksEnabled
          );
        }
        (async () => {
          try {
            console.log("[Extension] Loading furniture assets...");
            const extensionPath = this.extensionUri.fsPath;
            console.log("[Extension] extensionPath:", extensionPath);
            const bundledAssetsDir = path12.join(extensionPath, "dist", "assets");
            let assetsRoot = null;
            if (fs10.existsSync(bundledAssetsDir)) {
              console.log("[Extension] Found bundled assets at dist/");
              assetsRoot = path12.join(extensionPath, "dist");
            } else if (workspaceRoot) {
              console.log("[Extension] Trying workspace for assets...");
              assetsRoot = workspaceRoot;
            }
            if (!assetsRoot) {
              console.log("[Extension] \u26A0\uFE0F  No assets directory found");
              if (this.webview) {
                sendLayout(this.context, this.webview, this.defaultLayout);
                sendCurrentAgentStatuses(this.agents, this.webview);
                this.startLayoutWatcher();
              }
              return;
            }
            console.log("[Extension] Using assetsRoot:", assetsRoot);
            this.assetsRoot = assetsRoot;
            this.defaultLayout = loadDefaultLayout(assetsRoot);
            const charSprites = await this.loadAllCharacterSprites();
            if (charSprites && this.webview) {
              console.log(
                `[Extension] ${charSprites.characters.length} character sprites loaded, sending to webview`
              );
              sendCharacterSpritesToWebview(this.webview, charSprites);
            }
            const floorTiles = await loadFloorTiles(assetsRoot);
            if (floorTiles && this.webview) {
              console.log("[Extension] Floor tiles loaded, sending to webview");
              sendFloorTilesToWebview(this.webview, floorTiles);
            }
            const wallTiles = await loadWallTiles(assetsRoot);
            if (wallTiles && this.webview) {
              console.log("[Extension] Wall tiles loaded, sending to webview");
              sendWallTilesToWebview(this.webview, wallTiles);
            }
            const assets = await this.loadAllFurnitureAssets();
            if (assets && this.webview) {
              console.log("[Extension] \u2705 Assets loaded, sending to webview");
              sendAssetsToWebview(this.webview, assets);
            }
          } catch (err) {
            console.error("[Extension] \u274C Error loading assets:", err);
          }
          if (this.webview) {
            console.log("[Extension] Sending saved layout");
            sendLayout(this.context, this.webview, this.defaultLayout);
            sendCurrentAgentStatuses(this.agents, this.webview);
            this.startLayoutWatcher();
          }
        })();
        sendExistingAgents(this.agents, this.context, this.webview);
      } else if (message.type === "requestDiagnostics") {
        const diagnostics = [];
        for (const [, agent] of this.agents) {
          let jsonlExists = false;
          let fileSize = 0;
          try {
            const stat = fs10.statSync(agent.jsonlFile);
            jsonlExists = true;
            fileSize = stat.size;
          } catch {
          }
          diagnostics.push({
            id: agent.id,
            projectDir: agent.projectDir,
            projectDirExists: fs10.existsSync(agent.projectDir),
            jsonlFile: agent.jsonlFile,
            jsonlExists,
            fileSize,
            fileOffset: agent.fileOffset,
            lastDataAt: agent.lastDataAt,
            linesProcessed: agent.linesProcessed
          });
        }
        this.webview?.postMessage({ type: "agentDiagnostics", agents: diagnostics });
      } else if (message.type === "openSessionsFolder") {
        const projectDir = getProjectDirPath();
        if (projectDir && fs10.existsSync(projectDir)) {
          vscode3.env.openExternal(vscode3.Uri.file(projectDir));
        }
      } else if (message.type === "exportLayout") {
        const layout = readLayoutFromFile();
        if (!layout) {
          vscode3.window.showWarningMessage("Pixel Agents: No saved layout to export.");
          return;
        }
        const uri = await vscode3.window.showSaveDialog({
          filters: { "JSON Files": ["json"] },
          defaultUri: vscode3.Uri.file(path12.join(os9.homedir(), "pixel-agents-layout.json"))
        });
        if (uri) {
          fs10.writeFileSync(uri.fsPath, JSON.stringify(layout, null, 2), "utf-8");
          vscode3.window.showInformationMessage("Pixel Agents: Layout exported successfully.");
        }
      } else if (message.type === "addExternalAssetDirectory") {
        const uris = await vscode3.window.showOpenDialog({
          canSelectFolders: true,
          canSelectFiles: false,
          canSelectMany: false,
          openLabel: "Select Asset Directory"
        });
        if (!uris || uris.length === 0) return;
        const newPath = uris[0].fsPath;
        const cfg = readConfig();
        if (!cfg.externalAssetDirectories.includes(newPath)) {
          cfg.externalAssetDirectories.push(newPath);
          writeConfig(cfg);
        }
        await this.reloadAndSendCharacters();
        await this.reloadAndSendFurniture();
        this.webview?.postMessage({
          type: "externalAssetDirectoriesUpdated",
          dirs: cfg.externalAssetDirectories
        });
      } else if (message.type === "removeExternalAssetDirectory") {
        const cfg = readConfig();
        cfg.externalAssetDirectories = cfg.externalAssetDirectories.filter(
          (d) => d !== message.path
        );
        writeConfig(cfg);
        await this.reloadAndSendCharacters();
        await this.reloadAndSendFurniture();
        this.webview?.postMessage({
          type: "externalAssetDirectoriesUpdated",
          dirs: cfg.externalAssetDirectories
        });
      } else if (message.type === "importLayout") {
        const uris = await vscode3.window.showOpenDialog({
          filters: { "JSON Files": ["json"] },
          canSelectMany: false
        });
        if (!uris || uris.length === 0) return;
        try {
          const raw = fs10.readFileSync(uris[0].fsPath, "utf-8");
          const imported = JSON.parse(raw);
          if (imported.version !== 1 || !Array.isArray(imported.tiles)) {
            vscode3.window.showErrorMessage("Pixel Agents: Invalid layout file.");
            return;
          }
          this.layoutWatcher?.markOwnWrite();
          writeLayoutToFile(imported);
          this.webview?.postMessage({ type: "layoutLoaded", layout: imported });
          vscode3.window.showInformationMessage("Pixel Agents: Layout imported successfully.");
        } catch {
          vscode3.window.showErrorMessage("Pixel Agents: Failed to read or parse layout file.");
        }
      }
    });
    vscode3.window.onDidChangeActiveTerminal((terminal) => {
      this.activeAgentId.current = null;
      if (!terminal) return;
      for (const [id, agent] of this.agents) {
        if (agent.terminalRef && agent.terminalRef === terminal) {
          this.activeAgentId.current = id;
          webviewView.webview.postMessage({ type: "agentSelected", id });
          break;
        }
      }
    });
    vscode3.window.onDidCloseTerminal((closed) => {
      for (const [id, agent] of this.agents) {
        if (agent.terminalRef && agent.terminalRef === closed) {
          if (this.activeAgentId.current === id) {
            this.activeAgentId.current = null;
          }
          if (agent.isTeamLead) {
            this.removeTeammates(id);
          }
          dismissedJsonlFiles.set(agent.jsonlFile, Date.now());
          this.unregisterAgentHook(agent);
          removeAgent(
            id,
            this.agents,
            this.fileWatchers,
            this.pollingTimers,
            this.waitingTimers,
            this.permissionTimers,
            this.jsonlPollTimers,
            this.persistAgents
          );
          webviewView.webview.postMessage({ type: "agentClosed", id });
        }
      }
    });
  }
  /** Export current saved layout as a versioned default-layout-{N}.json (dev utility) */
  exportDefaultLayout() {
    const layout = readLayoutFromFile();
    if (!layout) {
      vscode3.window.showWarningMessage("Pixel Agents: No saved layout found.");
      return;
    }
    const workspaceRoot = vscode3.workspace.workspaceFolders?.[0]?.uri.fsPath;
    if (!workspaceRoot) {
      vscode3.window.showErrorMessage("Pixel Agents: No workspace folder found.");
      return;
    }
    const assetsDir = path12.join(workspaceRoot, "webview-ui", "public", "assets");
    let maxRevision = 0;
    if (fs10.existsSync(assetsDir)) {
      for (const file of fs10.readdirSync(assetsDir)) {
        const match = /^default-layout-(\d+)\.json$/.exec(file);
        if (match) {
          maxRevision = Math.max(maxRevision, parseInt(match[1], 10));
        }
      }
    }
    const nextRevision = maxRevision + 1;
    layout[LAYOUT_REVISION_KEY] = nextRevision;
    const targetPath = path12.join(assetsDir, `default-layout-${nextRevision}.json`);
    const json = JSON.stringify(layout, null, 2);
    fs10.writeFileSync(targetPath, json, "utf-8");
    vscode3.window.showInformationMessage(
      `Pixel Agents: Default layout exported as revision ${nextRevision} to ${targetPath}`
    );
  }
  async loadAllFurnitureAssets() {
    if (!this.assetsRoot) return null;
    let assets = await loadFurnitureAssets(this.assetsRoot);
    const config = readConfig();
    for (const extraDir of config.externalAssetDirectories) {
      console.log("[Extension] Loading external assets from:", extraDir);
      const extra = await loadFurnitureAssets(extraDir);
      if (extra) {
        assets = assets ? mergeLoadedAssets(assets, extra) : extra;
      }
    }
    return assets;
  }
  async loadAllCharacterSprites() {
    if (!this.assetsRoot) return null;
    let chars = await loadCharacterSprites(this.assetsRoot);
    const config = readConfig();
    for (const extraDir of config.externalAssetDirectories) {
      console.log("[Extension] Loading external character sprites from:", extraDir);
      const extra = await loadExternalCharacterSprites(extraDir);
      if (extra) {
        chars = chars ? mergeCharacterSprites(chars, extra) : extra;
      }
    }
    return chars;
  }
  async reloadAndSendFurniture() {
    if (!this.assetsRoot || !this.webview) return;
    try {
      const assets = await this.loadAllFurnitureAssets();
      if (assets) {
        sendAssetsToWebview(this.webview, assets);
      }
    } catch (err) {
      console.error("[Extension] Error reloading furniture assets:", err);
    }
  }
  async reloadAndSendCharacters() {
    if (!this.assetsRoot || !this.webview) return;
    try {
      const chars = await this.loadAllCharacterSprites();
      if (chars) {
        sendCharacterSpritesToWebview(this.webview, chars);
      }
    } catch (err) {
      console.error("[Extension] Error reloading character sprites:", err);
    }
  }
  startLayoutWatcher() {
    if (this.layoutWatcher) return;
    this.layoutWatcher = watchLayoutFile((layout) => {
      console.log("[Pixel Agents] External layout change \u2014 pushing to webview");
      this.webview?.postMessage({ type: "layoutLoaded", layout });
    });
  }
  dispose() {
    this.pixelAgentsServer?.stop();
    this.pixelAgentsServer = null;
    this.hookEventHandler?.dispose();
    this.hookEventHandler = null;
    this.layoutWatcher?.dispose();
    this.layoutWatcher = null;
    for (const id of [...this.agents.keys()]) {
      removeAgent(
        id,
        this.agents,
        this.fileWatchers,
        this.pollingTimers,
        this.waitingTimers,
        this.permissionTimers,
        this.jsonlPollTimers,
        this.persistAgents
      );
    }
    if (this.projectScanTimer.current) {
      clearInterval(this.projectScanTimer.current);
      this.projectScanTimer.current = null;
    }
    if (this.externalScanTimer) {
      clearInterval(this.externalScanTimer);
      this.externalScanTimer = null;
    }
    if (this.staleCheckTimer) {
      clearInterval(this.staleCheckTimer);
      this.staleCheckTimer = null;
    }
  }
};
function getWebviewContent(webview, extensionUri) {
  const distPath = vscode3.Uri.joinPath(extensionUri, "dist", "webview");
  const indexPath = vscode3.Uri.joinPath(distPath, "index.html").fsPath;
  let html = fs10.readFileSync(indexPath, "utf-8");
  html = html.replace(/(href|src)="\.\/([^"]+)"/g, (_match, attr, filePath) => {
    const fileUri = vscode3.Uri.joinPath(distPath, filePath);
    const webviewUri = webview.asWebviewUri(fileUri);
    return `${attr}="${webviewUri}"`;
  });
  return html;
}

// src/extension.ts
var providerInstance;
function activate(context) {
  console.log(`[Pixel Agents] PIXEL_AGENTS_DEBUG=${process.env.PIXEL_AGENTS_DEBUG ?? "not set"}`);
  const provider = new PixelAgentsViewProvider(context);
  providerInstance = provider;
  context.subscriptions.push(vscode4.window.registerWebviewViewProvider(VIEW_ID, provider));
  context.subscriptions.push(
    vscode4.commands.registerCommand(COMMAND_SHOW_PANEL, () => {
      vscode4.commands.executeCommand(`${VIEW_ID}.focus`);
    })
  );
  context.subscriptions.push(
    vscode4.commands.registerCommand(COMMAND_EXPORT_DEFAULT_LAYOUT, () => {
      provider.exportDefaultLayout();
    })
  );
}
function deactivate() {
  providerInstance?.dispose();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  activate,
  deactivate
});
//# sourceMappingURL=extension.js.map
