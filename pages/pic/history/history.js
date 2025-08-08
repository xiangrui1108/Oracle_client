const app = getApp();
var baseUrl = app.globalData.BaseUrl;
Page({

    /**
     * 页面的初始数据
     */
    data: {
      user:'',
      items: [], // 存储全部历史记录数据
      displayedItems: [], // 当前展示的数据项
      loadSize: 10, // 每次下拉加载更多时增加的条目数
    },

    /**
     * 生命周期函数--监听页面加载
     */
    onLoad(options) {
      this.setData({
        user:JSON.parse(wx.getStorageSync('user') || '{}'),
      });
      this.loadHistory(); // 加载历史记录
    },
    // 加载全部历史记录的函数
  loadHistory: function() {
    var that = this ;
    wx.request({
      url: baseUrl+'/pic/getHistory',
      method: 'GET',
      data: {
        id: that.data.user.id
      },
      success: (res) => {

        if (res.data.code == 200) {
          console.log('***')
          const items = res.data.data;
          const processedItems = items.map(item => ({
            ...item,
            ratingArray: Array.from({ length: 5 }, (_, index) => index < item.stars)
          }));
          console.log(items);
          that.setData({
            items: processedItems,
            displayedItems: processedItems.slice(0, that.data.loadSize) // 初始化展示的数据
          });
        }
      },
      fail: function(err) {
        console.log('请求失败', err);
      }
    });
    // const mockData = [
    //   {
    //     "id": 1, // 记录id
    //     "picUrl": "https://jgwlxr.obs.cn-south-1.myhuaweicloud.com/main.jpg", // 图片url
    //     "stars": 3, // 星级
    //     "time": "2025-03-01 10:00:00" // 时间
    //   },
    //   {
    //     "id": 2,
    //     "picUrl": "https://jgwlxr.obs.cn-south-1.myhuaweicloud.com/main.jpg",
    //     "stars": 5,
    //     "time": "2025-03-05 14:30:00"
    //   },
    //   // {
    //   //   "id": 3,
    //   //   "picUrl": "https://jgwlxr.obs.cn-south-1.myhuaweicloud.com/main.jpg",
    //   //   "stars": 2,
    //   //   "time": "2025-03-10 09:15:00"
    //   // },
    //   // {
    //   //   "id": 3,
    //   //   "picUrl": "https://jgwlxr.obs.cn-south-1.myhuaweicloud.com/main.jpg",
    //   //   "stars": 2,
    //   //   "time": "2025-03-10 09:15:00"
    //   // },
    //   // {
    //   //   "id": 3,
    //   //   "picUrl": "https://jgwlxr.obs.cn-south-1.myhuaweicloud.com/main.jpg",
    //   //   "stars": 2,
    //   //   "time": "2025-03-10 09:15:00"
    //   // },
    //   // {
    //   //   "id": 3,
    //   //   "picUrl": "https://jgwlxr.obs.cn-south-1.myhuaweicloud.com/main.jpg",
    //   //   "stars": 2,
    //   //   "time": "2025-03-10 09:15:00"
    //   // },
    //   // {
    //   //   "id": 3,
    //   //   "picUrl": "https://jgwlxr.obs.cn-south-1.myhuaweicloud.com/main.jpg",
    //   //   "stars": 2,
    //   //   "time": "2025-03-10 09:15:00"
    //   // },
    //   // {
    //   //   "id": 3,
    //   //   "picUrl": "https://jgwlxr.obs.cn-south-1.myhuaweicloud.com/main.jpg",
    //   //   "stars": 2,
    //   //   "time": "2025-03-10 09:15:00"
    //   // },
    //   // {
    //   //   "id": 3,
    //   //   "picUrl": "https://jgwlxr.obs.cn-south-1.myhuaweicloud.com/main.jpg",
    //   //   "stars": 2,
    //   //   "time": "2025-03-10 09:15:00"
    //   // },
    // ];
    const processedItems = mockData.map(item => ({
     ...item,
      ratingArray: Array.from({ length: 5 }, (_, index) => index < item.stars)
    }));
    that.setData({
      items: processedItems,
      displayedItems: processedItems.slice(0, that.data.loadSize) // 初始化展示的数据
    });
  },

  // 实现下拉加载更多
  onReachBottom: function() {
    const totalItems = this.data.items;
    const currentSize = this.data.displayedItems.length;

    if (currentSize < totalItems.length) {
      // 如果当前展示的数据量小于总数据量，加载更多数据
      const nextSize = currentSize + this.data.loadSize;
      this.setData({
        displayedItems: totalItems.slice(0, nextSize)
      });
    }
  }

    
})