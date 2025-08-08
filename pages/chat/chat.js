const app = getApp();
var baseUrl = app.globalData.BaseUrl;
var inputVal = '';
var msgList = [];
var windowWidth = wx.getSystemInfoSync().windowWidth;
var windowHeight = wx.getSystemInfoSync().windowHeight;
var keyHeight = 0;

/**
 * 初始化数据
 */
function initData(that) {
  inputVal = '';

  // msgList = [{
  //     speaker: 'server',
  //     contentType: 'text',
  //     content: ''
  //   },
  //   {
  //     speaker: 'user',
  //     contentType: 'text',
  //     content: ''
  //   }
  // ]
  // that.setData({
  //   msgList,
  //   inputVal
  // })
}

/**
 * 计算msg总高度
 */
// function calScrollHeight(that, keyHeight) {
//   var query = wx.createSelectorQuery();
//   query.select('.scrollMsg').boundingClientRect(function(rect) {
//   }).exec();
// }

Page({

  /**
   * 页面的初始数据
   */
  data: {
    scrollHeight: '100vh',
    inputBottom: 0,
    user: null,
    content: '',
    sessionID: -1,
    msgList: [],
    inputVal: '',
    unableInput:false,
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    // initData(this);
    var that = this;
    this.setData({
      user: JSON.parse(wx.getStorageSync('user') || '{}'),
      unableInput:false
    });
    this.getSessionID();
    console.log(this.data.unableInput);
    //  this.getChatData(this.data.sessionID);
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    console.log("unableInput:"+this.data.unableInput);
  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh: function () {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom: function () {

  },
  onUnload: function () {
    msgList = [];
    this.setData({
      msgList,
    });
  },
  getSessionID: function () {
    var that = this;
    wx.request({
      url: baseUrl+'/chat/getsession/' + that.data.user.id,
      method: 'GET',
      header: {
        'content-type': 'application/json',
        'token': that.data.user.token
      },
      success: function (res) {
        if (res.data.code == 200) {
          console.log(res);
          var Sessions = res.data.data;
          that.setData({
            sessionID: Sessions[0]
          })
          that.getChatData(Sessions[0]);
          console.log(that.data.sessionID);
        } else {

          console.log(res)
        }
      }

    })
  },

  getChatData: function (sessionID) {
    var that = this;
    console.log('sessionid'+sessionID);
    wx.request({
      url: baseUrl+'/chat/getdata/' + sessionID,
      method: 'GET',
      header: {
        'content-type': 'application/json',
        'token': this.data.user.token
      },
      success: function (res) {
        if (res.data.code == 200) {

          var messageList = res.data.data;
          console.log(messageList)
          for (let j in messageList) {
            let i = messageList[j];
            var tmp = {
              speaker: '',
              contentType: 'text',
              content: i.content
            }
            if (i.who == 0) {
              tmp.speaker = 'server';
            } else {
              tmp.speaker = 'user';
            }
            msgList.push(tmp);
          }
          that.setData({
            msgList,
          });
          that.setData({
            toView: 'msg-' + (msgList.length - 1),
            // inputBottom: keyHeight + 'px'
          })
          console.log(msgList)
        } else {
          console.log(res);
        }
      },
      fail: function () {
        console.log(fail)
      }
    })
  },
  /**
   * 获取聚焦
   */
  focus: function (e) {
    keyHeight = e.detail.height;
    console.log(keyHeight);
    this.setData({
      scrollHeight: (windowHeight - keyHeight) + 'px'
    });
    this.setData({
      toView: 'msg-' + (msgList.length - 1),
      inputBottom: keyHeight + 'px'
    });
  },

  //失去聚焦(软键盘消失)
  blur: function (e) {
    this.setData({
      scrollHeight: '100vh',
      inputBottom: 0
    });
    this.setData({
      toView: 'msg-' + (msgList.length - 1)
    });

  },

  /**
   * 发送点击监听
   */
  sendClick: function (e) {
    msgList.push({
      speaker: 'usr',
      contentType: 'text',
      content: e.detail.value
    })
    // console.log(e.detail.value)
    this.setData({
      content: e.detail.value
    });
    // this.content = e.detail.value;
    if(this.data.unableInput == true){
      wx.showModal({
        title: '请稍后再发送',
      });
      return ;
    }
    inputVal = '';
    this.setData({
      msgList,
      inputVal,
    });
    this.sendMessage();


  },

  getInput:function(e){
    this.setData({
      inputVal:e.detail.value
    });
  },
  sendBtn: function () {
    var that = this ;
    var inputVal = that.data.inputVal;
    msgList.push({
      speaker: 'usr',
      contentType: 'text',
      content: inputVal
    });
    console.log('inputVal:'+inputVal)
    this.setData({
      content: inputVal
    });
    // this.content = e.detail.value;
    inputVal = '';
    this.setData({
      msgList,
      inputVal,
    });
    this.sendMessage();
  },

  sendMessage() {
  
    this.setData({
      unableInput:true
    });
    var that = this;
    var session = {
      userID: that.data.user.id,
      sessionID: that.data.sessionID,
      startTime: ''
    };
    var messageList = [];
    let l = Math.min(that.data.msgList.length, 3);
    var tmpList = that.data.msgList.slice(-l);
    console.log(tmpList);
    const userText = this.data.content;
    console.log(userText);
    for (let j in tmpList) {
      let i = tmpList[j];
      let who = 0;
      if (i.speaker === 'usr') {
        who = 1;
      }
      var singleContent = i.content;
      var singleMessage = {
        'sessionID': that.data.sessionID,
        'who': who,
        'content': singleContent
      };
      messageList.push(singleMessage);
    }
    const chatData = {
      'session': session,
      'messageList': messageList
    };
    console.log("chatData");
    console.log(chatData);
    console.log(chatData.session);
    wx.request({
      url: baseUrl+'/chat/send',
      method: 'POST',
      header: {
        'content-type': 'application/json',
        'token': this.data.user.token
      },
      data: chatData,
      success: function (res) {
        console.log(res)
        that.setData({
          unableInput:false
        });
        if (res.data.code == 200) {
          const aMessage = res.data.data;
          that.pushMessageList(aMessage);
        } else {
          console.log(res.data.code);
        }
      },
      fail:function(e){
        console.log(e);
        wx.showModal({
          title: '系统异常',
          content: '请稍后再试',
        });
      }
    });



  },

  pushMessageList: function (aMessage) {
    const tmp = {
      speaker: '',
      contentType: 'text',
      content: aMessage.content
    };
    if (aMessage.who == 1) {
      tmp.speaker = 'user';
    } else {
      tmp.speaker = 'server';
    }
    msgList.push(tmp);

    this.setData({
      msgList,
    });
    this.setData({
      toView: 'msg-' + (msgList.length - 1),
      // inputBottom: keyHeight + 'px'
    });
  },
  /**
   * 退回上一页
   */
  toBackClick: function () {
    wx.navigateBack({})
  }

})