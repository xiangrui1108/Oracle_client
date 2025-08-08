// const { ConeShapeEmitter } = require("XrFrame/components/emitter");

// 引入 CryptoJS 库用于 HMAC-SHA256 加密
const CryptoJS = require('crypto-js');
function btoa(str) {
    return Buffer.from(str).toString('base64');
}

function buildAuthRequestUrl(requestUrl, apiKey, apiSecret) {
    const urlResult = new URL(requestUrl);
    const date = new Date().toUTCString();
    const method = "POST";
    const signatureOrigin = `host: ${urlResult.hostname}\ndate: ${date}\n${method} ${urlResult.pathname} HTTP/1.1`;
    const hmacObj = CryptoJS.HmacSHA256(signatureOrigin, apiSecret);
    const signatureSha = hmacObj.toString(CryptoJS.enc.Base64);
    const authorizationOrigin = `api_key="${apiKey}", algorithm="hmac-sha256", headers="host date request-line", signature="${signatureSha}"`;
    const authorization = btoa(authorizationOrigin);
    const values = {
        "host": urlResult.hostname,
        "date": date,
        "authorization": authorization
    };
    const queryString = new URLSearchParams(values).toString();
    return `${requestUrl}?${queryString}`;
}

function genCreateRequestData(appid, text) {
    return {
        "header": {
            "app_id": appid,
            "status": 3,
            "channel": "default",
            "callback_url": "default"
        },
        "parameter": {
            "oig": {
                "result": {
                    "encoding": "utf8",
                    "compress": "raw",
                    "format": "json"
                }
            }
        },
        "payload": {
            "oig": {
                "text": text
            }
        }
    };
}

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
        targetUrl: '',
        viewHeight: 100,
        score: 0,
        hasRated: false,
        user: '',
        scores: 0,
    },
    onLoad: function () {
        this.setData({
            charUrl: '/images/chat/server.svg',
            // user: JSON.parse(wx.getStorageSync('user') || '{}'),
            hasRated: false,
        });
        this.onShow();
    },

    onShow: function () {
        this.getUserInfo();
    },
    getUserInfo: function () {
        var that = this;
        this.setData({
            user: JSON.parse(wx.getStorageSync('user') || '{}')
        });
        wx.request({
            url: baseUrl + '/user/getUserInfo/?userId=' + that.data.user.id,
            header: {
                'content-type': 'application/json',
                'token': that.data.user.token
            },
            method: 'GET',
            success: function (res) {
                console.log(res);
                if (res.data.code == 200) {
                    console.log("4sasd");
                    const user = res.data.data;
                    user.token = that.data.user.token;
                    console.log(user);
                    that.setData({
                        user: user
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
        console.log(file_path);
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
        if (this.data.originFileBase64.length <= 2) {
            console.log("进入判断1");
            wx.showModal({
                content: '请先上传图片！',
                showCancel: false
            });
            return;
        }
        if (this.data.prompt.length <= 2) {
            console.log("进入判断2");
            wx.showModal({
                content: '提示词内容过短，请完善提示词！',
                showCancel: false
            });
            return;
        }
        if (this.data.user.scores < 5) {
            console.log("进入判断3");
            wx.showModal({
                content: '积分不足！',
                showCancel: false,
            });
            return;
        }
        var that = this;
        that.setData({
            stage: 1,
            upload_flag: true,
            viewHeight: 100
        });

        const appid = "74159dd4";
        const apiSecret = "Njc3YjZkMWYwNDgxMzA0ODkxYWZhY2Nk";
        const apiKey = "5ee475c7d483270b726d6039726a2757";
        const createHostUrl = "https://cn-huadong-1.xf-yun.com/v1/private/s3fd61810/create";

        const text = {
            "image": [that.data.originFileBase64],
            "prompt": that.data.prompt,
            "aspect_ratio": "1:1",
            "negative_prompt": "",
            "img_count": 4,
            "resolution": "2k"
        };
        const bText = btoa(JSON.stringify(text));
        const requestUrl = buildAuthRequestUrl(createHostUrl, apiKey, apiSecret);
        const requestData = genCreateRequestData(appid, bText);

        wx.request({
            url: requestUrl,
            method: 'POST',
            header: {
                'Content-Type': 'application/json',
                'host': new URL(createHostUrl).hostname,
                'app_id': appid
            },
            data: JSON.stringify(requestData),
            success: function (res) {
                if (res.statusCode === 200) {
                    that.setData({
                        targetUrl: res.data
                    });
                    that.setData({
                        stage: 2,
                        viewHeight: 120
                    });
                    that.decScores();
                } else {
                    console.log('不支持');
                    that.setData({
                        stage: 3,
                        viewHeight: 100
                    });
                }
            },
            fail: function (error) {
                console.log(error);
                that.setData({
                    stage: 3,
                    viewHeight: 100
                });
            }
        });
    },

    decScores: function () {
        var that = this;
        var scores = this.data.user.scores - 5;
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
    generateImage: function () {
        // 假设有一个后端接口，根据 prompt 返回图片的 URL
        // 你需要替换成实际的后端接口地址
        var that = this;
        this.setData({
            stage: 1,
            upload_flag: true
        });
        const backendUrl = baseUrl + '/generate/image';

        wx.request({
            url: backendUrl,
            method: 'GET',
            data: {
                prompt: this.data.prompt
            },
            success: (res) => {
                if (res.statusCode === 200) {
                    this.setData({
                        imageUrl: res.data.imageUrl
                    });
                } else {
                    wx.showToast({
                        title: '生成图片失败',
                        icon: 'none'
                    });
                }
            },
            fail: () => {
                wx.showToast({
                    title: '请求失败',
                    icon: 'none'
                });
            }
        });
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