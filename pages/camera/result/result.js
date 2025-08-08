var SHA256 = require('../../../utils/sha256.js')
const app = getApp();
var baseUrl = app.globalData.BaseUrl;
Page({
  data: {
    imagePath: '', // 图片地址
    imageBase64: '', // 图片Base64编码
    charData:null,
    isSuccess:false,
    isLoaded:false,
    isNum:false
  },
  toAI:function(){
    wx.navigateTo({
      url: '/pages/chat/chat',
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  //拍照+传图
  onLoad: function (options) {
    const imagePath = options.path
    const imageBase = options.photo
    //var imgData = imageBase.replace(/[\r\n]/g, '')
    console.log(options.path)
    console.log(options.photo)
    this.setData({
      imagePath: imagePath
    })
    var that = this
    wx.getFileSystemManager().readFile({
      filePath: imagePath,
      encoding: "base64",
      success: function (res) {
        console.log(res.data)
        that.setData({
          imageBase64: res.data.replace(/[\r\n]/g, '')
        })
        that.identify1()
      },
      fail: function (error) {
        // that.setData({
        //   imageBase64:imgData
        // })
        wx.getFileSystemManager().readFile({
          filePath: imageBase,
          encoding: "base64",
          success: function (res) {
            console.log(res.data)
            that.setData({
              imageBase64: res.data.replace(/[\r\n]/g, '')
            })
            that.identify1()
          }
        })
      }
    })
  },

  gotoCamera:function(){
    wx.reLaunch({
      url: '/pages/camera/camera',
    })
  },
  uuid: function () {
    function S4() {
      return (((1 + Math.random()) * 0x10000) | 0).toString(16).substring(1)
    }
    return S4() + S4() + S4()
  },

  truncate: function (q) {
    const size = q.length
    if (size <= 20) {
      return q
    }
    return q.slice(0, 10) + size + q.slice(size - 10, size)
  },
  identify1: function () {
    const that = this;
    wx.request({
      url: baseUrl+'/predict',
      method: 'POST',
      header: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      data: {
        base64Image: that.data.imageBase64,
      },
      success(res) {
        // 处理返回的数据
        that.setData({
          isLoaded:true
        })
        that.processResponse(res.data);
      },
      fail(error) {
        console.error("请求失败：", error);
      }
    });
  },
  processResponse(data) {
    if (data.code == 200) {
      // 显示预测结果
      
      this.setData({
        isSuccess:true,
        charData:data.data
      });
      if(isNumeric(this.data.charData.sWord)){
        this.setData({
          "charData.sWord":"无法匹配现代汉字，有待考古开发。",
          isNum:true
        });
      }
    } else {
      // 处理错误
      console.error("处理失败");
    }
  },
})

function isNumeric(str) {
  return /^[0-9]+$/.test(str); // 仅匹配整数
}
