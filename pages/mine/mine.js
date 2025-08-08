// pages/person/person.js


const app = getApp();
var baseUrl = app.globalData.BaseUrl;
Page({

  /**
   * 页面的初始数据
   */
  data: {
    hasuserInfo: true,
    username: null,
    selectedFlag: false,
    user:null,
    modalText:"联系我们",
    imageUrl:"/images/mine/contact_us.png",
    avatar:"https://jgwlxr.obs.cn-south-1.myhuaweicloud.com/images/mine/detail_user.png",
    showModal: false,
    iflogin:false,
 
  },
  jj: function () {
    wx.navigateTo({
      url: '/pages/mine/jianjie/index'
    })
  },
  zd: function () {
    wx.navigateTo({
      url: '/pages/orders/bill/bill'
    })
  },
  openModal: function() {
    this.setData({ showModal: true });
  },
  closeModal: function() {
    var that = this ;
    this.setData({ showModal: false });
  },
  aboutUs: function () {
   this.openModal();
  },
  onReady: function () {

    // 页面渲染完成
  },
  gotologin: function () {
    wx.navigateTo({
      url: '/pages/mine/login/login',
    })
  },
  userdetail: function () {
    if(this.data.iflogin === false){
      wx.showToast({
        title: '需登录查看',
        duration: 1500,
        icon: 'error',
        mask: true,
      })
    }else {
      wx.navigateTo({
        url: '/pages/mine/userdetail/userdetail',
      })
    }
  },
  toMyInformation: function (e) {
    if(this.data.iflogin === false){
      wx.showToast({
        title: '需登录查看',
        duration: 1500,
        icon: 'error',
        mask: true,

      })
    }else{
      this.userdetail();
      console.log(this.data.iflogin)
    }
    
  },
  onShow: function () {

    this.onLoad()
    this.onReady()
  },
  openmenu: function () {
    if (this.data.selectedFlag) {
      this.data.selectedFlag = false;
    } else {
      this.data.selectedFlag = true;
    }

    this.setData({
      selectedFlag: this.data.selectedFlag
    })
  },
  onLoad: function () {
    var that = this;
    that.setData({
      hasuserInfo: wx.getStorageSync('iflogin'),
      username: wx.getStorageSync('username'),
      user:JSON.parse(wx.getStorageSync('user')||{}),
      iflogin:wx.getStorageSync('iflogin')
    });
    wx.request({
      url: baseUrl+'/user/getUserInfo/?userId='+that.data.user.id,
      header: {
        'content-type': 'application/json',
        'token': that.data.user.token
      },
      method:'GET',
      success:function(res){
        console.log(that.data.iflogin);
        console.log(res);
        if(res.data.code == 200 ){
          console.log("4sasd")
          const user = res.data.data;
          user.token = that.data.user.token;
          console.log(user);
          that.setData({
            user:user
          });
          wx.setStorageSync('user', JSON.stringify(user));
        }else if(that.data.iflogin == true && res.data.code != 200 ){
          that.setData({
            iflogin:false,
            user:null,
          });
          wx.setStorageSync('iflogin', false);
          wx.setStorageSync('user', {});
          wx.showModal({
            content: '请重新登录',
            showCancel:false
          })
        }
      }
    })
  },
  onReady: function () {
    var that = this;
    that.setData({
      hasuserInfo: wx.getStorageSync('iflogin'),
      username: wx.getStorageSync('username')
    })
  },
  toIndex:function(){
    wx.navigateTo({
      url: '/pages/jianjie/jianjie',
    })
  },
  tohistory:function(){
    wx.navigateTo({
      url: '/pages/pic/history/history',
    })
  }
})