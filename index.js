const axios = require('axios');

const config = {
  APPID: "",
  APPSECRET: "",
  OPENID: "",
  TEMPLATE_ID: "",
  WEATHER_KEY: "",
  CITY_ID: "101210101"
};

async function getToken() {
  const url = `https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid=${config.APPID}&secret=${config.APPSECRET}`;
  const res = await axios.get(url);
  return res.data.access_token;
}

async function getWeatherInfo() {
  const url = `https://devapi.qweather.com/v7/weather/3d?location=${config.CITY_ID}&key=${config.WEATHER_KEY}`;
  const res = await axios.get(url);
  const d = res.data.daily[0];
  return {
    city: "杭州",
    weather: d.textDay,
    low: d.tempMin,
    high: d.tempMax,
    wind: d.windDirDay + d.windScaleDay + "级",
    tip: Number(d.tempMin) < 15 ? "早晚温差大，记得添衣❤️" : "今日天气舒适，也要好好开心～"
  };
}

async function sendMsg() {
  const token = await getToken();
  const weather = await getWeatherInfo();
  const postUrl = `https://api.weixin.qq.com/cgi-bin/message/template/send?access_token=${token}`;

  const data = {
    touser: config.OPENID,
    template_id: config.TEMPLATE_ID,
    data: {
      city: { value: weather.city },
      weather: { value: weather.weather },
      low: { value: weather.low },
      high: { value: weather.high },
      wind: { value: weather.wind },
      tip: { value: weather.tip }
    }
  };

  await axios.post(postUrl, data);
  console.log("✅ 杭州每日早8天气推送发送成功");
}

sendMsg().catch(err => {
  console.log("❌ 发送失败：", err.response?.data || err.message);
});
