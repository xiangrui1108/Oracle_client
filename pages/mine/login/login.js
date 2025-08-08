// pages/yiwuyima/mine/login/login.js
const app = getApp();
var baseUrl = app.globalData.BaseUrl;

Page({

  /**
   * 页面的初始数据
   */
  data: {
    message:"",
    password:"",
    success:false,
    userid:null,
    datas:{},
    showPass:true,
    inputType:"password",
    image:'/images/icons/kan.png'
  },
  // 获取账号 
  getmessage: function (e) {
    this.setData({
      message: e.detail.value
    });
  },
  // 获取密码 
  getpassword: function (e) {
    this.setData({
      password: e.detail.value
    })
  },
  // 登录 
 check: function () {
    var that = this;   
    var warn = null; 

     console.log('mes:',that.data.message)
     console.log('pwd:',that.data.password)
    if (that.data.message.length == 0) {
      wx.showToast({
        title: '用户名不能为空',
        duration: 1000
      })
    } else if (that.data.password.length == 0) {
      wx.showToast({
        title: '密码不能为空',
        duration: 1000
      })
    }else {
      wx.request({
        url: baseUrl+'/login',     
        method: "POST",
        data: {
          "username": that.data.message,
          "password": that.data.password
        },
        header: {
          'content-type': 'application/json'
        },
        success: function (res) {
          console.log("loginresult:",res)
          if (res.data.code == 5004) {  
            warn = "用户未注册";
            wx.showModal({
              title: '提示',
              content: warn,
              showCancel:false
            })
            return;
          } else if(res.data.code == 200){
            that.setData({
              success: true,
            })
            // wx.removeStorageSync('sessionid') 
            console.log(res.data.data.token);
            console.log(res.data);
            wx.setStorageSync('user',JSON.stringify(res.data.data));
            
            wx.setStorageSync('iflogin',that.data.success),
            wx.setStorageSync('username',that.data.message),
            wx.switchTab({
              url: '/pages/mine/mine',
            })
          }else{
            console.log("loginresult:",res)
            warn = "登陆失败";
            wx.showModal({
              title: '提示',
              content: warn,
              showCancel:false
            })
            return;
          }
        },
        fail:function(e){
          console.log("error2",e)
          wx.showModal({
            title: '登陆失败',
          })

        }
 
      });
 
 
 
    }
  },
  seepass:function()
  {
    if(this.data.showPass)
   {
    this.setData({
      showPass:false,
      inputType:"text",
      image:"/images/icons/bukan.png"
    });
   }
    else
    {
      this.setData({
        showPass:true,
        inputType:"password",
        image:"/images/icons/kan.png"
      });
    }
  },
 zhuce:function(){
    wx.navigateTo({
      url: '/pages/mine/register/register',
    })
 },
})