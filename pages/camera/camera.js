// pages/camera/camera.js
const app = getApp();
var baseUrl = app.globalData.BaseUrl;
Page({
    data: {
      imageSrc:'',
      imgData:''
    },

     toupload:function(){
      wx.navigateTo({
        url: '/pages/camera/upload/upload',
      })
    },
    
    tocamera:function(){
      wx.navigateTo({
        url: '/pages/camera/camera/camera',
      })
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
          //  url: '/pages/camera/result/result?photo=' + tempFilePaths,
           url: '/pages/poyi/poyi?photo=' + tempFilePaths,
           
         })      
       }
      })
     }
})
