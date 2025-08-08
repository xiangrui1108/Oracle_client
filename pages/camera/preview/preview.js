const app = getApp();
var baseUrl = app.globalData.BaseUrl;
Page({
  data: {
    cropBox: {
      topLeft: { x: 50, y: 50 },
      topRight: { x: 150, y: 50 },
      bottomLeft: { x: 50, y: 150 },
      bottomRight: { x: 150, y: 150 },
    },
    touchedCorner: null,
    windowWidth: 0,
    windowHeight: 0
  },

  onLoad: function(options) {
    this.ctx = wx.createCanvasContext('myCanvas', this);
    this.imagePath = options.path; // 图片路径
    this.drawImage();
    wx.getSystemInfo({
      success: (res) => {
        this.setData({
          windowWidth: res.windowWidth,
          windowHeight: res.windowHeight
        });
      }
    });
  },

  drawImage: function() {
    const {windowWidth, windowHeight } = this.data;
    this.ctx.clearRect(0, 0, windowWidth, windowHeight); // 清除之前的绘制
    this.ctx.drawImage(this.imagePath, 0, 0, windowWidth, windowHeight);
    this.drawCropBox();
    this.ctx.draw();
  },

  drawCropBox: function() {
    let box = this.data.cropBox;
    this.ctx.beginPath();
    this.ctx.moveTo(box.topLeft.x, box.topLeft.y);
    this.ctx.lineTo(box.topRight.x, box.topRight.y);
    this.ctx.lineTo(box.bottomRight.x, box.bottomRight.y);
    this.ctx.lineTo(box.bottomLeft.x, box.bottomLeft.y);
    this.ctx.closePath();
    this.ctx.setStrokeStyle('white');
    this.ctx.stroke();
  },

  touchStart: function(e) {
    let x = e.touches[0].x;
    let y = e.touches[0].y;
    this.data.touchedCorner = this.getTouchedCorner(x, y);
  },

  touchMove: function(e) {
    if (this.data.touchedCorner) {
      let x = e.touches[0].x;
      let y = e.touches[0].y;
      this.adjustRectangle(x, y);
      this.drawImage();
    }
  },

  adjustRectangle: function(x, y) {
    let box = this.data.cropBox;
    let corner = this.data.touchedCorner;

    // 更新触摸角的坐标
    box[corner] = { x: x, y: y };

    // 根据移动的角更新相邻的两个角的坐标
    switch (corner) {
      case 'topLeft':
        box['bottomLeft'].x = x;
        box['topRight'].y = y;
        break;
      case 'topRight':
        box['bottomRight'].x = x;
        box['topLeft'].y = y;
        break;
      case 'bottomLeft':
        box['topLeft'].x = x;
        box['bottomRight'].y = y;
        break;
      case 'bottomRight':
        box['topRight'].x = x;
        box['bottomLeft'].y = y;
        break;
    }

    this.setData({ 'cropBox': box });
  },

  touchEnd: function() {
    this.setData({ touchedCorner: null });
  },

  getTouchedCorner: function(x, y) {
    let box = this.data.cropBox;
    let minDistance = Infinity;
    let closestCorner = null;
    
    for (let corner in box) {
      let dx = box[corner].x - x;
      let dy = box[corner].y - y;
      let distance = Math.sqrt(dx * dx + dy * dy);
      if (distance < minDistance) {
        minDistance = distance;
        closestCorner = corner;
      }
    }

    return closestCorner;
  },

  cutImage: function() {
    let box = this.data.cropBox;
    let x = Math.min(box.topLeft.x, box.topRight.x, box.bottomLeft.x, box.bottomRight.x);
    let y = Math.min(box.topLeft.y, box.topRight.y, box.bottomLeft.y, box.bottomRight.y);
    let width = Math.max(box.topLeft.x, box.topRight.x, box.bottomLeft.x, box.bottomRight.x) - x;
    let height = Math.max(box.topLeft.y, box.topRight.y, box.bottomLeft.y, box.bottomRight.y) - y;

    wx.canvasToTempFilePath({
      canvasId: 'myCanvas',
      x: x,
      y: y,
      width: width,
      height: height,
      destWidth: width,
      destHeight: height,
      success: function(res) {
        wx.navigateTo({
          // url: '/pages/camera/result/result?path=' + res.tempFilePath,
          url: '/pages/poyi/poyi?path=' + res.tempFilePath,
      })
      },
      fail: function(err) {
        console.error('裁剪失败:', err);
      }
    }, this);
  }
});
