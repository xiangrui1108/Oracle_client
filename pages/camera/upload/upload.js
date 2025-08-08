// pages/upload/upload.js
const app = getApp();
var baseUrl = app.globalData.BaseUrl;
Page({
  data: {
   imgData:''
  },
  uploadPhoto(e) { // 从相册选取上传
   let that = this;
   //var FileSystemManager = wx.getFileSystemManager()
   wx.chooseImage({
    count: 9,  // 多上传9张
    sizeType: ['compressed'], // 可以指定是原图还是压缩图，默认二者都有
    sourceType: ['album'], // 可以指定来源是相册还是相机，默认二者都有
    success(res) {
     let tempFilePaths = res.tempFilePaths; // 返回选定照片的本地路径列表 

      wx.navigateTo({
        url: '/pages/camera/result/result?photo=' + tempFilePaths,
      })      
    }
   })
  },
  // upload(path) { // 该函数没用
  //  let that = this;
  //  wx.showToast({ icon: "loading", title: "正在上传……" });

  //      wx.navigateTo({
  //       url: '/pages/camera/redult/result?photo=' + res.tempImagePath,
  //     })
  // },
  // cacheImages(tempFilePaths) {//该函数没有被调用过
  //   let that = this;
  //   // 遍历照片路径列表
  //   tempFilePaths.forEach((tempFilePath) => {
  //     wx.getFileSystemManager().readFile({
  //       filePath: tempFilePath,
  //       encoding: 'base64',
  //       success: (res) => {
  //         // 将照片缓存在小程序本地
  //         wx.setStorage({
  //           key: 'cachedImage_' + new Date().getTime(), // 使用时间戳作为唯一标识
  //           data: res.data,
  //           success: function () {
  //             console.log('照片缓存成功');
  //             that.setData({
  //               imgData:'data:image/jpeg;base64,' + res.data
  //             });
  //            wx.navigateTo({
  //               url: '/pages/camera/result/result?photo=' + res.data,
  //           })
  //             // 在这里可以进行其他操作，例如展示缓存成功的提示等
  //           },
  //           fail: function (error) {
  //             console.error('照片缓存失败:', error);
  //           }
  //         });
  //       },
  //       fail: (error) => {
  //         console.error('读取照片失败:', error);
  //       }
  //     });
  //   });
  // }
 })