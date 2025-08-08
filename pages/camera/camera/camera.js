// pages/camera/camera/camera.js
const app = getApp();
var baseUrl = app.globalData.BaseUrl;
Page({
  data: {
    imageSrc:''
  },

  // 拍照
  takePhoto: function () {
      const ctx = wx.createCameraContext()
      ctx.takePhoto({
          quality: 'high',
          success: (res) => {

              wx.navigateTo({
                   url: '/pages/predict/preview/preview?path=' + res.tempImagePath,
               })
               
          }
      })
  },

})
