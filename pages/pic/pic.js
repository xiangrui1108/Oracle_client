const app = getApp();
var baseUrl = app.globalData.BaseUrl;
Page({
  data: {
    prompt: '',
    imageUrl: '',
    charUrl: '',
    stage: 0, //0 initial  1 generating 2 generated
    upload_flag: false,
    originFilePath: '',
    originFileBase64: '',
    taskId : null,
    // targetUrl: 'https://storage.hidreamai.com/image/p_e4466a16-157a-11f0-9602-00163e62d579_wm.jpg',
    targetUrl: null,
    viewHeight: 100,
    score: 0,
    hasRated: false,
    user: '',
    scores:0,

  },
  onLoad: function () {
    
    this.setData({
      charUrl: '/images/chat/logo.png',
      // charUrl:'/images/chat/00.png',
      // user: JSON.parse(wx.getStorageSync('user') || '{}'),
      hasRated: false,
    });
    this.onShow();
  },

  onShow: function () {
    this.getUserInfo();
    
  },
  getUserInfo:function(){
    var that = this ;
    this.setData({
      user: JSON.parse(wx.getStorageSync('user') || '{}')
    });
    wx.request({
      url: baseUrl+'/user/getUserInfo/?userId='+that.data.user.id,
      header: {
        'content-type': 'application/json',
        'token': that.data.user.token
      },
      method:'GET',
      success:function(res){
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
        }
      }
    });
    this.setData({
      scores: that.data.user.scores
    });
    console.log(this.data.user);
  },
  uploadImage: function () {
    // 让用户选择一张图片

    var that = this;
    wx.chooseImage({
      count: 1, // 默认9，设置图片的最大数量
      sizeType: ['original', 'compressed'], // 可以指定是原图还是压缩图，默认二者都有
      sourceType: ['album', 'camera'], // 可以指定来源是相册还是相机，默认二者都有
      success: function (res) {
        // 返回选定照片的本地文件路径列表，tempFilePath可以作为img标签的src属性显示图片
        var tempFilePaths = res.tempFilePaths;

        //以Base64 缓存
        that.setData({
          originFilePath: res.tempFilePaths
        });

        console.log(that.data.originFilePath);
        that.readOriginFile();

        // 上传图片
        wx.uploadFile({
          url: baseUrl + '/files/upload',
          filePath: tempFilePaths[0],
          name: 'file', // 必须填写，因为后端通过这个字段接收文件

          success: function (uploadRes) {
            // 上传成功后的处理
            console.log('上传成功', uploadRes);
            that.setData({
              charUrl: tempFilePaths[0]
            });
            // 可以根据需求处理返回的响应，比如显示上传成功提示，更新页面显示等
          },
          fail: function (error) {
            // 上传失败后的处理
            console.error('上传失败', error);
          }
        })
      }
    })
  },

  readOriginFile: function () {

    var that = this;
    var file_path = this.data.originFilePath[0];
    console.log(file_path)
    wx.getFileSystemManager().readFile({
      filePath: file_path,
      encoding: 'base64',
      success: function (res) {
        that.setData({
          originFileBase64: res.data.replace(/[\r\n]/g, '')
        });
        // console.log(res.data);
        // console.log(that.data.originFileBase64);
      },
      fail: function (error) {
        console.log('失败:' + JSON.stringify(error));
      }
    });
  },
  onInput: function (event) {
    this.setData({
      prompt: event.detail.value
    });
  },
 
  testGenerateImage: function () {
    if (!this.validateInput()) {
      return;
    }

    var that = this;
    that.setData({
      stage: 1,
      upload_flag: true,
      viewHeight: 100
    });
    // that.setData({
    //   taskId:"250410172121844129535601",
    // });
    console.log(that.data.prompt);
    console.log(that.data.user.token);
    console.log(that.data.taskId)
    

    wx.request({
      url: baseUrl + '/chat/createTask',
      method: 'POST',
      header: {
        'content-type': 'application/x-www-form-urlencoded', // 改成表单格式
        'token': that.data.user.token
      },
      data: {
        imageBase64: that.data.originFileBase64,
        prompt: "这是一个甲骨文图片，是走路的走字，以甲骨文‘走’字的动态为灵感 —— 像人甩开双臂、大步迈腿的原始形态，塑造一个原始人行走场景。体格健壮的原始人身披兽皮，赤脚踩在广袤大地（地面有稀疏野草和碎石），双臂前后摆动，双腿迈开呈跨步姿态，眼神专注向前。背景是史前旷野：远处有起伏山峦、茂密原始森林，天空或为晴朗蓝底缀着疏云，或为黄昏暖橙色调。光影强调人物腿部肌肉的发力感，整体氛围粗粝而充满生命力，突出‘行走’的原始力量，画面需隐约呼应甲骨文‘走’字的线条动态。"
      },
      success: function (createRes) {
        console.log(createRes);
        console.log(createRes.data.code)
        if (createRes.data.code === "200") {
            console.log(createRes);
            // 修正获取任务ID的方式
            const taskId = createRes.data.data; 
            that.setData({
                taskId:taskId
            })
            console.log('创建任务成功，任务 ID:', taskId);

          // 创建任务成功后，调用 queryTask 接口查询任务状态
          wx.request({
            url: baseUrl + '/chat/queryTask/' + that.data.taskId,
            method: 'GET',
            header: {
              'content-type': 'application/json',
              'token': that.data.user.token
            },
            success: function (queryRes) {
              console.log("1111")
              console.log(queryRes);
              console.log(queryRes.data.data.header);
              if (queryRes.data.code === "200") {
                const res_tmp = queryRes.data.data.image_url;
                console.log('查询任务成功，任务结果:', queryRes.data);
                console.log("res-tmp:",res_tmp);
      
                that.setData({
                  stage: 2,
                  viewHeight: 120,
                  targetUrl: res_tmp.image_wm,
                });
                that.decScores();
              } else {
                console.log('查询任务失败，状态码:', queryRes.statusCode);
                that.setData({
                  stage: 3,
                  viewHeight: 100
                });
              }
            },
            fail: function (queryError) {
              console.log('查询任务出错:', queryError);
              that.setData({
                stage: 3,
                viewHeight: 100
              });
            }
          });
          // wx.request({
          //   url: baseUrl + '/chat/queryTask/?taskId=' + that.data.taskId,
          //   method: 'GET',
          //   headers: {
          //     'content-type': 'application/json',
          //     'token': that.data.user.token
          //   },
          //   success: function (queryRes) {
          //     if (queryRes.data.code === "200") {
          //       console.log('查询任务成功，任务结果:', queryRes.data);
          //       // 这里根据任务结果进行相应处理，比如更新界面显示
          //       that.setData({
          //         stage: 2,
          //         viewHeight: 120,
          //         // 假设任务结果中包含相关数据，可根据实际情况设置
          //         taskResult: queryRes.data 
          //       });
          //       that.decScores();
          //     } else {
          //       console.log('查询任务失败，状态码:', queryRes.statusCode);
          //       that.setData({
          //         stage: 3,
          //         viewHeight: 100
          //       });
          //     }
          //   },
          //   fail: function (queryError) {
          //     console.log('查询任务出错:', queryError);
          //     that.setData({
          //       stage: 3,
          //       viewHeight: 100
          //     });
          //   }
          // });
        } else {
          console.log('创建任务失败，状态码:', createRes.statusCode);
          that.setData({
            stage: 3,
            viewHeight: 100
          });
        }
      },
      fail: function (createError) {
        console.log('创建任务出错:', createError);
        that.setData({
          stage: 3,
          viewHeight: 100
        });
      }

      // success: function (res) {
      //   if (res.statusCode === 200) {
      //     // console.log(res)
      //     that.setData({
      //       targetUrl: res.data
      //     });
      //     that.setData({
      //       stage: 2,
      //       viewHeight: 120
      //     });
      //     that.decScores();
      //   } else {
      //     console.log('不支持');
      //     that.setData({
      //       stage: 3,
      //       viewHeight: 100
      //     });
      //   }

      // },
      // fail: function (error) {
      //   console.log(error);
      //   that.setData({
      //     stage: 3,
      //     viewHeight: 100
      //   });
      // }
    })
    console.log('即将发送的imageBase64值:', that.data.originFileBase64);
  },

  decScores: function () {
    var that = this;
    var scores = this.data.user.scores-5;
    this.setData({
      "user.scores": scores 
    });
    wx.setStorageSync('user', JSON.stringify(that.data.user));
    wx.request({
      url: baseUrl + '/user/update',
      method: "PUT",
      data: that.data.user,
      header: {
        'content-type': 'application/json',
        'token': this.data.user.token
      },
      success: function (e) {
        if (e.data.code == 200) {
          console.log("扣分成功");
          that.setData({
            scores: scores,
          });
        } else {
          console.log("处理失败");
        }
      },
      fail: function (e) {
        console.log("请求失败");
      }
    })
  },
  GenerateImage: async function () {
    if (!this.validateInput()) {
      return;
    }

    var that = this;
    that.setData({
        stage: 1,
        upload_flag: true,
        viewHeight: 100
    });
    try{
      const createRequestUrl = buildAuthRequestUrl(create_host_url);
      const createData = genCreateRequestData(that.data.prompt, that.data.originFileBase64);
      const createHeaders = getHeaders(create_host_url);
      const createRes = await new Promise((resolve, reject) => {
          wx.request({
              url: createRequestUrl,
              method: 'POST',
              headers: createHeaders,
              data: createData,
              success: (res) => {
                  if (res.statusCode === 200) {
                    console.log(res);
                    resolve(res.data);
                  } else {
                      reject(res);
                  }
              },
              fail: (error) => {
                that.setData({
                  stage: 3,
                  viewHeight: 100
                });
                  reject(error);
              }
          });
      });

      const taskId = createRes.header.task_id;
      this.setData({ taskId:taskId });
      console.log("taskid",taskId);
      // 查询任务状态，直到任务完成
      while (true) {
          const queryRequestUrl = buildAuthRequestUrl(query_host_url);
          const queryData = {
              "header": {
                  "app_id": appid,
                  "task_id": taskId
              }
          };
          const queryDataStr = JSON.stringify(queryData); // 确保数据转换为JSON字符串
          const queryHeaders = getHeaders(query_host_url);

          const queryRes = await new Promise((resolve, reject) => {
              wx.request({
                  url: queryRequestUrl,
                  method: 'POST',
                  headers: queryHeaders,
                  data: queryDataStr ,
                  success: (res) => {
                      console.log('Query Request Success:', res); 
                      console.log(res.data.header.task_status)
                      if (res.statusCode === 200) {
                          resolve(res.data);
                      } else {
                          reject(res);
                      }
                  },
                  fail: (error) => {
                      console.error('Query Request Failed:', error); // 打印详细错误信息
                      reject(error);
                  }
              });
          });

          const taskStatus = queryRes.header.task_status;
          if (taskStatus === '3') {  // 任务完成
              // 这里假设返回数据结构中图片信息在 payload.result.text 字段，你需要根据实际返回结构调整
              const imageData = queryRes.payload.result.text;
              // 假设这里需要将 base64 数据转换为可展示的图片 URL，具体转换方式根据实际情况调整
              // const imageUrl = `data:image/png;base64,${imageData}`; 
              this.setData({targetUrl: imageData, stage: 2, upload_flag: false });
              break;
          } else if (taskStatus === '1' || taskStatus === '2') {  // 任务处理中
              await new Promise(resolve => setTimeout(resolve, 5000));  // 等待1秒后再次查询
          } else {
              wx.showToast({
                  title: '查询任务状态失败',
                  icon: 'none'
              });
              break;
          }
      }
    } catch (error) {
        wx.showToast({
            title: '生成图片失败',
            icon: 'none'
        });
        that.setData({
          stage: 3,
          viewHeight: 100
        });
        console.error(error);
    }
    
  
  },
  saveImage: function () {
    var that = this;
    wx.getSetting({
      success(res) {
        if (!res.authSetting['scope.writePhotosAlbum']) {
          wx.authorize({
            scope: 'scope.writePhotosAlbum',
            success() {
              // 用户已授权，可以保存图片
              downloadAndSaveImage();
            },
            fail() {
              // 用户拒绝授权，可以引导用户打开设置页面
              wx.showModal({
                title: '提示',
                content: '您需要授权才能保存图片到相册',
                showCancel: false,
                success(modalSuccess) {
                  wx.openSetting();
                }
              });
            }
          })
        } else {
          // 用户已授权
          downloadAndSaveImage(that.data.targetUrl);
        }
      }
    })
  },
  returnToIndex: function () {
    wx.switchTab({
      url: '/pages/index/index', // 首页的路径
    })

  },
  goToHistory: function () {
    wx.navigateTo({
      url: '/pages/pic/history/history',
    })
  },
  keepGenerating: function () {
    this.setData({
      stage: 0,
      upload_flag: false,
      viewHeight: 100,
      hasRated: false,
      targetUrl: ''
    });
  },
  rateImage: function (e) {
    this.setData({
      score: e.currentTarget.dataset.score
    });
  },
  onHide: function () {
    console.log('unhide called***************');
  },
  onUnload: function () {
    if (this.data.targetUrl === '') {
      return false;
    }
    if (this.data.hasRated === false) {
      this.submitStar();
    }
  },
  submitStar: function () {
    var f = this.data.hasRated;
    console.log(f);
    if (f === true) {
      wx.showToast({
        title: '已评价，请勿重复操作',
        icon: 'none', // 'none' 表示不显示图标
        duration: 1500 // 提示持续时间为1.5秒
      });

      return;
    }
    const stars = this.data.score;
    var that = this;
    const User = that.data.user;
    const time = getCurrentFormattedDate();
    console.log(time);
    wx.request({
      url: baseUrl + '/pic/addHistory',
      method: 'POST',
      header: {
        'Conten-Type': 'application/json',
        'token': User.token
      },
      data: {
        'id': User.id,
        'picUrl': that.data.targetUrl,
        'stars': stars,
        'time': time
      },
      success: function (e) {
        that.setData({
          hasRated: true
        });
        wx.showToast({
          title: '评价成功！',
          icon: 'none', // 'none' 表示不显示图标
          duration: 1500 // 提示持续时间为1.5秒
        });

      }
    })
  },
  
  validateInput: function () {
    if (this.data.originFileBase64.length <= 2) {
        this.showErrorModal('请先上传图片！');
        return false;
    }
    // if (this.data.prompt.length <= 2) {
    //     this.showErrorModal('提示词内容过短，请完善提示词！');
    //     return false;
    // }
    if (this.data.user.scores < 5) {
        this.showErrorModal('积分不足！');
        return false;
    }
    return true;
  },

  showErrorModal: function (content) {
      wx.showModal({
          content: content,
          showCancel: false
      });
  }

});


function downloadAndSaveImage(imgUrl) {
  wx.downloadFile({
    url: imgUrl, // 替换为图片的实际网络地址
    success: function (downloadRes) {
      if (downloadRes.statusCode === 200) {
        wx.saveImageToPhotosAlbum({
          filePath: downloadRes.tempFilePath,
          success(res) {
            wx.showToast({
              title: '保存成功',
              icon: 'success',
              duration: 2000
            })
          }
        })
      }
    },
  })
};

function getCurrentFormattedDate() {
  // 创建一个新的日期对象，代表当前时间
  const now = new Date();

  // 补零函数，确保月份、日期、小时和分钟为双位数字
  function padTo2Digits(num) {
    return num.toString().padStart(2, '0');
  }

  // 获取年、月（月份从0开始，因此需要+1）、日
  const year = now.getFullYear();
  const month = padTo2Digits(now.getMonth() + 1);
  const day = padTo2Digits(now.getDate());

  // 获取小时和分钟
  const hours = padTo2Digits(now.getHours());
  const minutes = padTo2Digits(now.getMinutes());

  // 合并日期和时间为指定格式的字符串
  return `${year}-${month}-${day} ${hours}:${minutes}`;
};