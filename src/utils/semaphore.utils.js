"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Semaphore = void 0;
var Semaphore = /** @class */ (function () {
    function Semaphore(max) {
        this.counter = 0;
        this.waiting = [];
        this.max = max;
    }
    Semaphore.prototype.take = function () {
        if (this.waiting.length > 0 && this.counter < this.max) {
            this.counter += 1;
            var promise = this.waiting.shift();
            if (promise) {
                promise.resolve(undefined);
            }
        }
    };
    Semaphore.prototype.acquire = function () {
        var _this = this;
        if (this.counter < this.max) {
            this.counter += 1;
            return new Promise(function (resolve) {
                resolve(undefined);
            });
        }
        return new Promise(function (resolve, err) {
            _this.waiting.push({ resolve: resolve, err: err });
        });
    };
    Semaphore.prototype.release = function () {
        this.counter -= 1;
        this.take();
    };
    Semaphore.prototype.purge = function () {
        var unresolved = this.waiting.length;
        for (var i = 0; i < unresolved; i += 1) {
            this.waiting[i].err("Task has been purged.");
        }
        this.counter = 0;
        this.waiting = [];
        return unresolved;
    };
    return Semaphore;
}());
exports.Semaphore = Semaphore;
