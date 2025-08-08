const app = getApp();
var baseUrl = app.globalData.BaseUrl;
Page({

  /**
   * 页面的初始数据
   */
  data: {

    success: false,
    user: null,
    datas: {},
    pwd:'',
    pwd2:''

  },

  onLoad: function () {
    var that = this;
    var User = JSON.parse(wx.getStorageSync('user') || '{}')
    that.setData({
      user: User,
    })
  },
  // 选择头像按钮点击事件
  chooseImage: function () {
    // 触发文件选择框
    const timestamp = Date.now(); // 获取当前时间的时间戳

    var that = this ;
    wx.chooseImage({
      count: 1, // 选择一张图片
      sizeType: ["compressed"], // 压缩图片
      sourceType: ["album", "camera"], // 从相册或相机选择
      success: (res) => {
        const tempFilePath = res.tempFilePaths[0];
        // 将选择的图片显示在页面上
        that.setData({
          "user.avatar": tempFilePath,
        });
        console.log(tempFilePath);
        // 上传文件
        wx.uploadFile({
          url: baseUrl+'/files/upload', // 上传接口的URL
          filePath: tempFilePath, // 要上传的文件路径
          name: 'file', // 服务器接受文件的字段名
          success: function (uploadRes) {
            // p = uploadRes.data ;
            // p = JSON.parse(JSON.stringify(uploadRes));
            that.setData({
              "user.avatar":JSON.parse(uploadRes.data).data
            });
            // console.log(that.data.user.avatar)
            console.log('上传成功', JSON.parse(uploadRes.data).data);
          },
          fail: function (error) {
            // 上传失败的处理逻辑
            console.error('上传失败', error);
          }
        });
      },
    });

  },

  // 文件选择框变化事件，用于上传头像
  uploadImage: function (e) {
    const tempFilePath = e.detail.tempFilePaths[0];
    // 将选择的图片显示在页面上
    this.setData({
      avatar: tempFilePath,
    });
  },

  getNewPassword:function(e){
    this.setData({
      pwd:e.detail.value
    });
    // console.log(this.data.pwd);
  },
  getNewPassword2:function(e){
    this.setData({
      pwd2:e.detail.value
    });
  },
  // 获取账号 
  getmessage: function (e) {

    this.setData({
      "user.username": e.detail.value
    })
  },
  // 获取密码 

  //获取邮箱
  getemail: function (e) {
    this.setData({
      "user.email": e.detail.value
    })
  },
  //获取手机号
  getphonenum: function (e) {
    this.setData({
      "user.phone": e.detail.value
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
  // 
  check: function () {
    var that = this;
    var warn = null;
    const USER = that.data.user;
    if(!this.isValidEmail(that.data.user.email)){
      wx.showToast({
        title: '邮箱输入有误',
        icon: "none",
        duration: 1000,
      });
      return ;
    }
    if(!this.isValidMobile(that.data.user.phone)){
      wx.showToast({
        title: '手机输入有误',
        icon: "none",
        duration: 1000,
      });
      return ;
    }
    const pwd = this.data.pwd;
    const pwd2 = this.data.pwd2;
    if(pwd != pwd2){
      wx.showToast({
        title: '两次密码输入不一致',
        icon:'none',
        duration:1000
      });
      return ;
    }
    if(pwd.length < 8 ){
      wx.showToast({
        title: '密码应至少8位',
        icon:'none',
        duration:1000
      });
      return ;
    }
    wx.request({
      url: baseUrl+'/user/update',
      method: "PUT",
      data: {
        "id":USER.id,
        "avatar":USER.avatar,
        "username":USER.username,
        "email":USER.email,
        "phone":USER.phone,
        "password":pwd,
      },
      header: {
        'content-type': 'application/json',
        'token': this.data.user.token
      },
      success: function (res) {
        console.log(res)
        if (res.data.code == 200) {
          that.setData({
              success: true,
            }),
            wx.setStorageSync('user', JSON.stringify(USER))
            console.log(that.data.user.avatar);
            wx.showModal({
              title: '提示',
              showCancel: false,
              content: '修改成功',
              success: function (res) {
                wx.switchTab({
                  url: '/pages/mine/mine',
                })
              }

            })
          return;
        } else {
          warn = res.data.msg;
          wx.showToast({
            title: warn,
            icon: 'none',
            duration: 2000
          })
        }
      }
    })
  },
})