const app = getApp();
var baseUrl = app.globalData.BaseUrl;
Page({

  /**
   * 页面的初始数据
   */
  data: {
    username: "",
    password: "",
    email: "",
    rptpassword: "",
    phone: "",
    tjr: null,
    success: false,
    userid: null,
    datas: {},
    yzm: 0,
    showPass: true,
    inputType: "password",
    image: '/images/icons/kan.png',
    showPass1: true,
    showyzm: "获取验证码",
    timee: 60,
    ifcan: false,
    inputType1: "password",
    image1: '/images/icons/kan.png'
  },
  seepass: function () {
    if (this.data.showPass)
      this.setData({
        showPass: false,
        inputType: "text",
        image: "/images/icons/bukan.png"
      })
    else
      this.setData({
        showPass: true,
        inputType: "password",
        image: "/images/icons/kan.png"
      })
  },
  seepass1: function () {
    if (this.data.showPass1)
      this.setData({
        showPass1: false,
        inputType1: "text",
        image1: "/images/icons/bukan.png"
      })
    else
      this.setData({
        showPass1: true,
        inputType1: "password",
        image1: "/images/icons/kan.png"
      })
  },
  // 获取账号 
  getmessage: function (e) {
    this.setData({
      username: e.detail.value
    })
  },
  // 获取密码 
  getpassword: function (e) {
    this.setData({
      password: e.detail.value
    })
  },
  // 获取密码 
  getrptpassword: function (e) {
    this.setData({
      rptpassword: e.detail.value
    })
  },
  //获取邮箱
  getemail: function (e) {
    this.setData({
      email: e.detail.value
    })
  },
  //获取手机号
  getphonenum: function (e) {
    this.setData({
      phone: e.detail.value
    })
  },
  //获取推荐人
  gettjr: function (e) {
    this.setData({
      tjr: e.detail.value
    })
  },
  getyzm: function (e) {
    this.setData({
      yzm: e.detail.value
    })
  },
  isValidEmail: function (Emailaddr) {
    var regex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
    return regex.test(Emailaddr);
  },
  isValidMobile:function(mobile) {
    var regex = /^1[3-9]\d{9}$/;
    return regex.test(mobile);
  },
  getCode: function () {
    var that = this;
    if (!this.isValidEmail(that.data.email)) {
      wx.showToast({
        title: '邮箱输入有误',
        icon: "none",
        duration: 1000,
      });
      return;
    }
    this.countDown();
    console.log("register:"+baseUrl+"/sendEmailCode")
    wx.request({
      url: baseUrl+'/sendEmailCode',
      method: "GET",
      data: {
        "email": that.data.email
      },
      header: {
        'content-type': 'application/json'
      },
      success: function (res) {
        console.log(res)
        if (res.data.code != 200) {
          that.countDownReset();
          wx.showModal({
            title: '提示',
            content: res.data.msg
          })
          return
        } else {
          wx.showToast({
            title: '发送成功',
          })
        }
      },
      fail:function(res){
        console.log("申请验证码失败")
      }
    })

  },
  countDown: function () {
    var that = this;
    var inter = setInterval(function () {
      that.setData({
        ifcan: true,
        showyzm: that.data.timee + 's后重发',
        timee: that.data.timee - 1
      });
      if (that.data.timee < 0) {
        clearInterval(inter)
        that.setData({
          showyzm: '获取验证码',
          timee: 60,
          ifcan: false
        });
      }
    }.bind(that), 1000);
  },
  countDownReset: function () {
    this.setData({
      timee: -1
    });
  },
  check: function () {
    var that = this;
    var warn = null;
    console.log(that.data.username)
    console.log(that.data.email)
    console.log(that.data.rptpassword)
    console.log(that.data.password)
    if (that.data.username.length == 0) {
      wx.showToast({
        title: '用户名不能为空',
        icon:"none",
        duration: 1000
      })
    } else if (that.data.password.length < 8) {
      wx.showToast({
        title: '密码应至少8位',
        icon:"none",
        duration: 1000
      })
    } else if (that.data.password !== that.data.rptpassword) {
      wx.showToast({
        title: '输入密码不一致',
        icon:"none",
        duration: 1000
      })

    } else if (!this.isValidEmail(that.data.email)) {
      wx.showToast({
        title: '邮箱输入有误',
        icon:"none",
        duration: 1000,
      });
    } else if (that.data.yzm.length == 0) {
      wx.showToast({
        title: '请输入验证码',
        icon:"none",
        duration: 1000
      })
    } else if(!this.isValidMobile(that.data.phone)){
      wx.showToast({
        title: '请输入正确的手机号码',
        icon:"none",
        duration: 1000
      })
    }
    else {
      wx.request({
        url: baseUrl+'/register',
        method: "POST",
        data: {
          "phone": that.data.phone,
          "code": that.data.yzm,
          "email": that.data.email,
          "username": that.data.username,
          "password": that.data.password,
          "avatar":"https://jgwlxr.obs.cn-south-1.myhuaweicloud.com/default.svg"
        },
        header: {
          'content-type': 'application/json',
        },
        success: function (res) {
          console.log(res)
          if (res.data.code != 200) {
            warn = res.data.msg;
            wx.showModal({
              title: '提示',
              content: warn,
              showCancel:false
            })
          } else {
            that.setData({
                success: true,
              }),
              wx.showToast({
                title: '注册成功',
                icon: 'success',
                duration: 2000
              }),
              wx.navigateTo({
                url: '/pages/mine/login/login',
              })
          }
        }

      })

    }
  },
  zhuce: function () {
    wx.navigateTo({
      // url: '/pages/yiwuyima/mine/register/register',
      url: '/pages/mine/register/register',
    })
  },
})