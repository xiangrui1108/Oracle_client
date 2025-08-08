// pages/detail/detail.js
Page({
  data: {
    title: '',
    desc: '',
    image: ''
  },
  onLoad: function(options) {
    this.setData({
      title: options.title,
      desc: options.desc,
      image: options.image
    });
  }
})
