// app.js
// java -jar /root/jgw/springboot-0.0.1-SNAPSHOT.jar
const serverurl = 'http://localhost:9090'
// const serverurl = 'http://115.120.194.57:9090'

App({
  onLaunch() {
    // 展示本地存储能力
    const logs = wx.getStorageSync('logs') || []
    logs.unshift(Date.now())
    wx.setStorageSync('logs', logs)


    // 登录
    wx.login({
      success: res => {
        // 发送 res.code 到后台换取 openId, sessionKey, unionId
      }
    })
  },
  onShow:function(){
    // return ;
    const user = JSON.parse(wx.getStorageSync('user'));
    // console.log(user);
    wx.request({
      // url: 'http://localhost:9090/islogin',
      // url:'http://115.120.194.57:9090/islogin',
      url:serverurl+'/islogin',
      method:'POST',
      header: {
        'content-type': 'application/json',
        'token': user.token
      },
      success:function(res){
        if(res.data.code != 200){
          // console.log(JSON.stringify(res));
          wx.setStorageSync('user', '{}')
          wx.setStorageSync('iflogin', false)
        }else{
          wx.setStorageSync('iflogin', true)
        }
      },
      fail:function(res){
        // console.log(JSON.stringify(res));
        wx.setStorageSync('user', '{}')
        wx.setStorageSync('iflogin', false)
      }
    })
  },
  globalData: {
    // BaseUrl:'http://localhost:9090',
    // BaseUrl:'http://115.120.194.57:9090',
    BaseUrl:serverurl,
    userInfo: null
  }
})
