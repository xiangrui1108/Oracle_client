const app = getApp();
var baseUrl = app.globalData.BaseUrl;
Page({

  /**
   * 页面的初始数据
   */
  data: {
    myinfo: {
      avatar: "https://jgwlxr.obs.cn-south-1.myhuaweicloud.com/images/mine/detail_user.png",
      username: "木临林森",
      email: "10059006@qq.com",
      phone: "1025059669",
      scores: "10"
    }

  },

  onShow:function(){
    this.onLoad();
  },
  /**
   * 生命周期函数--监听页面加载
   */

  onLoad: function (options) {
    var that = this;
    that.setData({
      myinfo:JSON.parse(wx.getStorageSync('user') || '{}')
    });
    
    console.log(this.data.myinfo);
  },

 
  back: function () {
    var pages = getCurrentPages();
    var prevPage = pages[pages.length - 2];
    wx.setStorageSync('user', '{}')
    wx.setStorageSync('iflogin', false)
    wx.setStorageSync('username', null)

    wx.switchTab({
      url: '/pages/mine/mine',
    })
  },
  new: function () {
    wx.navigateTo({
      url: '/pages/mine/userxg/userxg',
    })
  }
})