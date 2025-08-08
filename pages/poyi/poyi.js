var SHA256 = require('../../utils/sha256.js')
const app = getApp();
var baseUrl = app.globalData.BaseUrl;
Page({
  data: {
    imagePath: '', // 图片地址
    imageBase64: '', // 图片Base64编码
    predictions: '',
    charData:null,
    isSuccess:false,
    isloadingimg:false,
    isLoaded:false,
    isNum:false,

    simpleisSuccess:false,
    simpleisloadingimg:false,
    simpleisLoaded:false,
    simpleisNum:false,
    simpleimageBase64:'',

    conversionType:'simplifiedToOracle', 
    ischange:true,
    changetype:1,//1代表甲骨转简体 ，未开始，2代表甲骨转简体中，3代表甲骨转简体结束
    isfinish:false,
    restype:0,//1代表转成简体，2代表转成金文，3代表未成功
    imageBase64: '/images/poyi/cameraFrame.png', 
    imageSrc2: '/images/poyi/logo.png',
    textnotice:'注意！该汉字无甲骨文对应图片，故展示金文',
    text1:'有',
    textsimple:'字',
    textgu:'古',
    inputText:'',
    iamge1:'/images/poyi/logo.png',

    user:null,
  },
  switchConversionType() {
    this.setData({
      conversionType: this.data.conversionType ==='simplifiedToOracle'? 'oracleToSimplified' :'simplifiedToOracle'
    });
  },
    /**
   * 生命周期函数--监听页面加载
   */
  //拍照+传图
  onLoad: function (options) {
    console.log(options)
    this.setData({
      user:JSON.parse(wx.getStorageSync('user')||'{}')
    });
    this.setData({
      inputText:'字'
    });
    if (!options || Object.keys(options).length === 0) {
      return;
    }
    const imagePath = options.path
    const imageBase = options.photo
    //var imgData = imageBase.replace(/[\r\n]/g, '')
    console.log(options.path)
    console.log(options.photo)
    this.setData({
      isloadingimg:true,
      imagePath: imagePath,
      conversionType:"oracleToSimplified"
    })
    var that = this
    wx.getFileSystemManager().readFile({
      filePath: imagePath,
      encoding: "base64",
      success: function (res) {
        console.log(res)
        // console.log(res.data)
        that.setData({
          imageBase64: res.data.replace(/[\r\n]/g, '')
        })
        that.identify1()
      },
      fail: function (error) {
        wx.getFileSystemManager().readFile({
          filePath: imageBase,
          encoding: "base64",
          success: function (res) {
            console.log(res.data)
            that.setData({
              imageBase64: res.data.replace(/[\r\n]/g, '')
            })
            that.identify1()
          }
        })
      }
    })
  },
  identify1: function () {
    const that = this;
    wx.request({
      url: baseUrl+'/predict',
      method: 'POST',
      header: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      data: {
        base64Image: that.data.imageBase64,
      },
      success(res) {
        // 处理返回的数据
        that.setData({
          isLoaded:true
        })
        that.processResponse(res.data);
      },
      fail(error) {
        console.error("请求失败：", error);
      }
    });
  },
  processResponse(data) {
    if (data.code == 200) {
      // 显示预测结果
      this.setData({
        isSuccess:true,
        charData:data.data
      });

      this.setData({
        'charData.obc': 'https://jgwlxr.obs.cn-south-1.myhuaweicloud.com/' + this.data.charData.obc // 在原有内容前拼接新文字
      });
      if(isNumeric(this.data.charData.sWord)){
        this.setData({
          "charData.sWord":"无法匹配现代汉字，有待考古开发。",
          isNum:true
        });
      
      }else {
        this.setData({
          textgu:this.data.charData.sWord,
        });
      }
    } else {
      // 处理错误
      console.error("转简体字处理失败");
    }
  },
  handleInput() {
    // 这里可根据需求做输入内容的处理
  },
  toaihelper:function(){
    wx.navigateTo({
      url: '/pages/chat/chat',
    })
  },
  tocamera:function(){
    wx.navigateTo({
      url: '/pages/camera/camera',
    })
  },
  uuid: function () {
    function S4() {
      return (((1 + Math.random()) * 0x10000) | 0).toString(16).substring(1)
    }
    return S4() + S4() + S4()
  },
  handleInput(e) {
    this.setData({
      inputText: e.detail.value
    });
  },
  convert() {
    const inputText = this.data.inputText;
    if (inputText.trim() === '') {
      wx.showToast({
        title: '请输入内容',
        icon: 'none'
      });
      return;
    }
    if (inputText.length > 1) {
      wx.showToast({
        title: '只能输入一个汉字',
        icon: 'none'
      });
      return;
    }
    const chineseReg = /^[\u4e00-\u9fa5]$/;
    if (!chineseReg.test(inputText)) {
      wx.showToast({
        title: '请输入中文汉字',
        icon: 'none'
      });
      return;
    }
    this.setData({
      textsimple:inputText,
      simpleisloadingimg:true
    });
    // console.log('输入合法，输入的汉字是：', inputText);
    this.sendCharRequest();
  },
  sendCharRequest:function(){
    var char  = this.data.inputText;
    var that = this;
    console.log('发送的数据',char)
    wx.request({
      // url:baseUrl+'/poyi',
      url:baseUrl+'/oracle-bone/query',
      method:'GET',
      header:{
        'Content-Type':'application/json',
        'token':this.data.user.token,
      },
      data:{
        character:char,
      },
      success:function(res){
        console.log(res);
        if (res.data.code == 200) {
          that.setData({
            simpleisLoaded:true,
          });
          that.simpleProcessResponse(res.data);
        }else {
          that.setData({
            simpleisSuccess:true,
            simpleimageBase64:'/images/poyi/logo.png',
            simpleisLoaded:true,
            textsimple:'未找到与 '+that.data.inputText+ ' 对应的甲骨文',
          });
        }
      },
      fail(error) {
        console.error("请求失败：", error);
      }
    })
  },
  simpleProcessResponse:function(data){
    if(data.code == 200){
      this.setData({
        simpleisSuccess:true,
        simpleimageBase64:'https://jgwlxr.obs.cn-south-1.myhuaweicloud.com/' + data.data,
      });
    }else {
      console.error("转甲骨文处理失败");
    }
  }
})

function isNumeric(str) {
  return /^[0-9]+$/.test(str); // 仅匹配整数
}