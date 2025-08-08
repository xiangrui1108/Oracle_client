// index.js
// 获取应用实例
// pages/calendar/calendar.js

const app = getApp();
var baseUrl = app.globalData.BaseUrl;
// const url = "https://jgw.obs.cn-north-4.myhuaweicloud.com"
const url = "https://jgwlxr.obs.cn-south-1.myhuaweicloud.com"
Page({
  data: {
    motto: 'jgw',
    userInfo: {},
    hasUserInfo: false,
    canIUseGetUserProfile: false,
    autoplay: true,
    interval: 5000,
    duration: 100,
    startTouchY: 0,
    viewHeight: 250,
    iflogin: false,
    lunarday:'',
    lunarmonth:'',
    year:'',
    day:'',
    tmpulr:'',
    // 如需尝试获取用户信息可改为false
    banner_list: null,
    downitems: [
      {
        title: '今日甲骨',
        desc: '甲骨文是中国商周时期刻写在龟甲和牛、羊等兽骨上的文字。甲骨文记载的内容十分丰富，涉及祭祀、战争、农牧业、官制、刑法、医药、天文历法等。甲骨文是中国已发现的古代文字中年代最早、体系较为完整的文字，对中国文字的形成与发展有深远的影响。甲骨文已经具备了汉字的基本结构，很多字体至今仍在使用，是汉字发展的源头和中华优秀传统文化的根脉，值得我们认真研究与传承。',
        image: url+'/images/home/'+'01.png',
        showFull: false
      },
      {
        title: '殷商遗址',
        desc: '甲骨文是中国商周时期刻写在龟甲和牛、羊等兽骨上的文字。甲骨文记载的内容十分丰富，涉及祭祀、战争、农牧业、官制、刑法、医药、天文历法等。甲骨文是中国已发现的古代文字中年代最早、体系较为完整的文字，对中国文字的形成与发展有深远的影响。甲骨文已经具备了汉字的基本结构，很多字体至今仍在使用，是汉字发展的源头和中华优秀传统文化的根脉，值得我们认真研究与传承。',
        image: url+'/images/home/'+'02.png',
        showFull: false
      },
      {
        title: '安阳甲骨',
        desc: '文集',
        image: url+'/images/home/'+'03.png',
        showFull: false
      }
    ],
    indicatorDotsdown: false,
    autoplaydown: false,
    intervaldown: 5000,
    durationdown: 1000,
    circulardown: true
  },

  onLoad: function () {
    this.setData({
      iflogin: wx.getStorageSync('iflogin')
    });
    let date = new Date();
    let dateString = date.toLocaleString('zh-Hans-u-ca-chinese');
    console.log(dateString);
    console.log(dateString.split(" ")[0]);
    let inputStr = "2025年二月27";
    let tyear = dateString.substring(0, inputStr.length - 5);
    let tmonth = dateString.substring(inputStr.length - 4, inputStr.length - 2);
    let tday = dateString.substring(inputStr.length - 2);
    let lunarday = convertToLunarDay(tday);
    let today = new Date();
    let year = today.getFullYear();
    let month = today.getMonth()+1;
    let day = today.getDay();
    this.setData({
      lunarday:lunarday,
      lunarmonth:tmonth,
      year:year,
      month:month,
      day:day,
      tmpulr:url+'/images/home/'
    });
    this.setData({
      banner_list: [{
        "banner": [{
            "pic_url": this.data.tmpulr + "jiagu02.png",
          },
          {
            "pic_url": this.data.tmpulr + "jiagu01.png",
          },
          {
            "pic_url": this.data.tmpulr + "jiagu03.png",
          },
          {
            "pic_url": this.data.tmpulr + "jiagu04.png",
          },
        ]

      },
    ]
    });
    console.log(`年：${this.data.year}, 月：${this.data.month}, 日：${this.data.day}`);
    console.log(`年：${this.data.year}, 月：${this.data.lunarmonth}, 日：${this.data.lunarday}`);

  },
  onShow: function () {
    this.setData({
      iflogin: wx.getStorageSync('iflogin')
    });
  },


  // 事件处理函数
  bindViewTap() {
    wx.navigateTo({
      url: '../logs/logs'
    })
  },
  // toartpage:function(){
  //   wx.navigateTo({
  //     url: '/pages/art/art',
  //   })
  // },

  tochat: function () {
    if (!this.data.iflogin) {
      showLoginPrompt();
      return;
    }
    wx.navigateTo({
      url: '/pages/chat/chat',
    })
  },
  jump: function () {

    wx.navigateTo({
      url: '/pages/jianjie/jianjie',
    })
  },
  toshibie: function () {
    if (!this.data.iflogin) {
      showLoginPrompt();
      return;
    }
    wx.navigateTo({
      url: '/pages/predict/predict',
      // url: '/pages/tmp/tmp',
    })
  },

  topic: function () {
    console.log("pic clicked");
    // if (!this.data.iflogin) {
    //   showLoginPrompt();
    //   return;
    // }
    wx.navigateTo({
      url: '/pages/pic/pic',
    })
  },

  getUserProfile(e) {
    // 推荐使用wx.getUserProfile获取用户信息，开发者每次通过该接口获取用户个人信息均需用户确认，开发者妥善保管用户快速填写的头像昵称，避免重复弹窗
    wx.getUserProfile({
      desc: '展示用户信息', // 声明获取用户个人信息后的用途，后续会展示在弹窗中，请谨慎填写
      success: (res) => {
        console.log(res)
        this.setData({
          userInfo: res.userInfo,
          hasUserInfo: true
        })
      }
    })
  },
  touchStart: function (event) {
    this.setData({
      startTouchY: event.touches[0].clientY
    });
  },

  touchEnd: function (event) {
    const endTouchY = event.changedTouches[0].clientY;
    const {
      startTouchY
    } = this.data;
    const deltaY = endTouchY - startTouchY;

    if (deltaY > 0) {
      // 下滑动作
      this.setData({
        viewHeight: 247 // 增加高度
      });
    } else {
      // 上滑动作
      this.setData({
        viewHeight: 231 // 减少高度
      });
    }
  },
  toPoyi:function(){
    if (!this.data.iflogin) {
      showLoginPrompt();
      return;
    }
    wx.navigateTo({
      url:"/pages/poyi/poyi",
    })
  },
  tojianjie:function(){
    wx.navigateTo({
      url: '/pages/jianjie/jianjie',
    })
  },
  toggleDesc: function(e) {
    const index = e.currentTarget.dataset.index;
    const items = this.data.items;
    items[index].showFull = !items[index].showFull;
    this.setData({
      items: items
    });
  },
  navigateToDetail: function(e) {
    const index = e.currentTarget.dataset.index;
    console.log(index);
    const item = this.data.downitems[index];
    wx.navigateTo({
      url: `/pages/index/detail/detail?title=${item.title}&desc=${item.desc}&image=${item.image}`
    });
  },
});



// 显示请先登录的提示框
function showLoginPrompt() {
  wx.showModal({
    title: '', // 提示的标题
    content: '请先登录', // 提示的内容
    showCancel: true, // 是否显示取消按钮
    cancelText: '取消', // 取消按钮的文字，最多 4 个字符
    cancelColor: '#e3ddd8', // 取消按钮的文字颜色
    confirmText: '去登录', // 确定按钮的文字，最多 4 个字符
    confirmColor: '#b3935d', // 确定按钮的文字颜色
    success: function (res) {
      if (res.confirm) {
        // 用户点击了去登录
        console.log('用户点击去登录')
        // 这里可以加入登录页面的跳转逻辑
        wx.navigateTo({
          url: '/pages/mine/login/login'
        });

      } else if (res.cancel) {
        // 用户点击了取消
        console.log('用户点击取消')
        // 这里可以加入相应的逻辑，比如返回上一页
        // wx.navigateBack();
      }
    }
    
  });

};


function convertToLunarDay(day) {
  const lunarDays = ["初一", "初二", "初三", "初四", "初五", "初六", "初七", "初八", "初九", "初十", "十一", "十二", "十三", "十四", "十五", "十六", "十七", "十八", "十九", "二十", "廿一", "廿二", "廿三", "廿四", "廿五", "廿六", "廿七", "廿八", "廿九", "三十"];
  var dayStr= lunarDays[parseInt(day) - 1];
  return dayStr;
}


