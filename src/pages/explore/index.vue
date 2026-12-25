<template>
  <view class="page" :style="{ height: `${pageHeight}px` }">
    <scroll-view v-if="feed" scroll-y class="page__scroll">
      <view class="hero">
        <image class="hero__bg" src="/static/explore/hero.jpg" mode="aspectFill" />
        <view class="hero__copy" :style="{ paddingTop: `${statusBarHeight}px` }">
          <view class="hero__spacer"></view>
          <view class="hero__titles">
            <text class="hero__en">{{ feed.header.en }}</text>
            <text class="hero__zh">{{ feed.header.zh }}</text>
          </view>
          <text class="hero__sub">{{ feed.header.subtitle }}</text>
        </view>
      </view>

      <view class="sheet">
        <view v-if="showWanted" class="block">
          <view class="head">
            <text class="title">{{ feed.wantedCities.title }}</text>
            <view v-if="feed.wantedCities.showAll" class="all" @tap="openCities">
              <text class="all__text">全部</text>
              <view class="arrow arrow--light">
                <view class="arrow__line"></view>
                <view class="arrow__head"></view>
              </view>
            </view>
          </view>
          <text class="lead">{{ feed.wantedCities.lead }}</text>
          <view class="cards">
            <view v-for="city in wantedCities" :key="city.cityId" class="card" @tap="stay">
              <view class="photo photo--city">
                <image
                  v-if="cityCover(city.coverImageKey)"
                  class="photo__img"
                  :src="cityCover(city.coverImageKey)"
                  mode="aspectFill"
                />
              </view>
              <text class="name">{{ city.cityName }}</text>
              <text v-if="city.description" class="meta">{{ city.description }}</text>
            </view>
          </view>
        </view>

        <view v-if="feed.livingInCity.visible" class="block">
          <text class="title">{{ feed.livingInCity.title }}</text>
          <text class="lead">{{ feed.livingInCity.lead }}</text>
          <view class="split">
            <view class="split__copy">
              <view>
                <text class="en">{{ feed.livingInCity.en }}</text>
                <template v-if="livingItem">
                  <text class="story__title">{{ livingItem.title }}</text>
                  <text class="story__quote story__quote--soft">{{ livingItem.quote }}</text>
                  <text v-if="livingWho(livingItem)" class="story__who">{{
                    livingWho(livingItem)
                  }}</text>
                </template>
              </view>
              <view class="read" @tap="stay">
                <text class="read__text">{{ feed.livingInCity.readStory }}</text>
                <view class="arrow">
                  <view class="arrow__line"></view>
                  <view class="arrow__head"></view>
                </view>
              </view>
            </view>
            <image v-if="livingCover" class="split__photo" :src="livingCover" mode="aspectFill" />
            <image
              v-else-if="!livingItem"
              class="split__photo"
              src="/static/explore/living.jpg"
              mode="aspectFill"
            />
            <view v-else class="split__photo"></view>
          </view>
        </view>

        <view v-if="feed.stories.visible" class="block">
          <text class="title">{{ feed.stories.title }}</text>
          <text class="lead">{{ feed.stories.lead }}</text>
          <view v-if="!stiry && !showWeekend" class="read" @tap="stay">
            <text class="read__text">{{ feed.stories.readStory }}</text>
            <view class="arrow">
              <view class="arrow__line"></view>
              <view class="arrow__head"></view>
            </view>
          </view>
          <view v-else class="split" :class="showWeekend ? 'split--story' : 'split--text'">
            <view class="split__copy">
              <view v-if="stiry">
                <text class="en">{{ feed.stories.en }}</text>
                <text class="story__quote">{{ stirySentence(stiry) }}</text>
                <view class="person">
                  <image
                    v-if="cityCover(stiry.imageKey)"
                    class="avatar"
                    :src="cityCover(stiry.imageKey)"
                    mode="aspectFill"
                  />
                  <view v-else class="avatar"></view>
                  <text v-if="storyWho(stiry)" class="story__who">{{ storyWho(stiry) }}</text>
                </view>
              </view>
              <view v-if="stiry || !showWeekend" class="read" @tap="stay">
                <text class="read__text">{{ feed.stories.readStory }}</text>
                <view class="arrow">
                  <view class="arrow__line"></view>
                  <view class="arrow__head"></view>
                </view>
              </view>
            </view>
            <view v-if="showWeekend && weekendCard" class="weekend" @tap="stay">
              <image class="weekend__bg" src="/static/explore/weekend.jpg" mode="aspectFill" />
              <view class="weekend__body">
                <text class="en">{{ weekendCard.title }}</text>
                <text v-if="weekendCard.text1" class="weekend__line">{{ weekendCard.text1 }}</text>
                <text v-if="weekendCard.text2" class="weekend__line">{{ weekendCard.text2 }}</text>
                <view v-if="departureName || arrivalName" class="route">
                  <text v-if="departureName" class="route__city">{{ departureName }}</text>
                  <view v-if="departureName && arrivalName" class="arrow">
                    <view class="arrow__line"></view>
                    <view class="arrow__head"></view>
                  </view>
                  <text v-if="arrivalName" class="route__city">{{ arrivalName }}</text>
                </view>
                <text v-if="livingDaysLabel" class="days">{{ livingDaysLabel }}</text>
                <view class="read" @tap="stay">
                  <text class="read__text">{{
                    weekendCard.readStory || feed.stories.readStory
                  }}</text>
                  <view class="arrow">
                    <view class="arrow__line"></view>
                    <view class="arrow__head"></view>
                  </view>
                </view>
              </view>
            </view>
          </view>
        </view>

        <view v-if="showWomen" class="block">
          <view class="head">
            <text class="title">{{ feed.womenSafeHomes.title }}</text>
            <view v-if="feed.womenSafeHomes.showAll" class="all" @tap="stay">
              <text class="all__text">全部</text>
              <view class="arrow arrow--light">
                <view class="arrow__line"></view>
                <view class="arrow__head"></view>
              </view>
            </view>
          </view>
          <text class="lead">{{ feed.womenSafeHomes.lead }}</text>
          <view class="cards">
            <view v-for="home in womenHomes" :key="home.id" class="card" @tap="stay">
              <view class="photo photo--city">
                <image
                  v-if="cityCover(home.coverUrl)"
                  class="photo__img"
                  :src="cityCover(home.coverUrl)"
                  mode="aspectFill"
                />
                <view v-if="home.badge" class="badge">
                  <text class="badge__text">{{ home.badge }}</text>
                </view>
              </view>
              <text class="name">{{ home.name }}</text>
              <text v-if="womenMeta(home)" class="meta">{{ womenMeta(home) }}</text>
            </view>
          </view>
        </view>

        <view v-if="showDiscover" class="block">
          <view class="head">
            <text class="title">{{ feed.discoverHomes.title }}</text>
            <view v-if="feed.discoverHomes.showAll" class="all" @tap="stay">
              <text class="all__text">全部</text>
              <view class="arrow arrow--light">
                <view class="arrow__line"></view>
                <view class="arrow__head"></view>
              </view>
            </view>
          </view>
          <text v-for="(line, index) in feed.discoverHomes.lead" :key="index" class="lead">
            {{ line }}
          </text>
          <view class="cards">
            <view v-for="home in discoverHomes" :key="home.id" class="card" @tap="stay">
              <view class="photo photo--home">
                <image
                  v-if="cityCover(home.coverUrl)"
                  class="photo__img"
                  :src="cityCover(home.coverUrl)"
                  mode="aspectFill"
                />
              </view>
              <text class="name">{{ home.name }}</text>
              <text v-if="discoverMeta(home)" class="meta">{{ discoverMeta(home) }}</text>
            </view>
          </view>
        </view>
      </view>
    </scroll-view>

    <view v-else-if="pending" class="state">
      <text class="state__text">加载中</text>
    </view>

    <view v-else-if="failed" class="state">
      <text class="state__text">探索页加载失败</text>
      <view class="all" @tap="load">
        <text class="all__text">重试</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { onShow } from "@dcloudio/uni-app";
import {
  getExploreFeed,
  httpsCover,
  type ExploreCityCard,
  type ExploreDiscoverCard,
  type ExploreFeed,
  type ExploreLivingInCityCard,
  type ExploreStoryCard,
  type ExploreWomenSafeCard,
} from "@/api/explore-feed";

/** 接口还没有上线房源城市时，用来把「想去的城市」画出来。有真实条目后不再使用。 */
const WANTED_CITY_MOCK: ExploreCityCard[] = [
  {
    cityId: "mock-dali",
    cityName: "大理",
    coverImageKey: "/static/explore/living.jpg",
    description: "苍山下的日子",
  },
  {
    cityId: "mock-xiamen",
    cityName: "厦门",
    coverImageKey: "/static/explore/weekend.jpg",
    description: "鼓浪屿的风",
  },
];

/** 接口还没保存 Stiry / Weekend 时，用来把「真实交换故事」画出来。有真实内容后不再使用。 */
const STIRY_MOCK: ExploreStoryCard = {
  imageKey: "/static/explore/hero.jpg",
  title: "",
  memberName: "Yunqi",
  cityName: "深圳",
  quote: "我在成都住了7天，第一次觉得自己不用赶时间。",
};

const WEEKEND_MOCK = {
  visible: true,
  title: "Weekend",
  readStory: "阅读故事",
  text1: "去别人的城市过一个周末",
  text2: null,
  departureCity: { cityId: "mock-shenzhen", cityName: "深圳" },
  arrivalCity: { cityId: "mock-shanwei", cityName: "汕尾" },
  livingDays: 2,
};

/** 接口还没有女性安心房源时，用来把「女性友好空间」画出来。有真实条目后不再使用。 */
const WOMEN_HOME_MOCK: ExploreWomenSafeCard[] = [
  {
    id: "mock-women-dali",
    name: "双廊洱海小院",
    cityName: "大理",
    coverUrl: "/static/explore/living.jpg",
    hostLabel: "女性房主",
    homeTypeLabel: "整套",
    badge: "女性推荐",
  },
  {
    id: "mock-women-xiamen",
    name: "鼓浪屿海景阁楼",
    cityName: "厦门",
    coverUrl: "/static/explore/weekend.jpg",
    hostLabel: "女性房主",
    homeTypeLabel: "整套",
    badge: "女性推荐",
  },
];

/** 接口还没保存可交换的家时用来画卡片。不带「精选房源」「房源上新」。有真实条目后不再使用。 */
const DISCOVER_HOME_MOCK: ExploreDiscoverCard[] = [
  {
    id: "mock-home-dali",
    name: "白族三坊一照壁",
    cityName: "大理",
    placeName: "古城核心区",
    hostNickname: "王叔",
    coverUrl: "/static/explore/hero.jpg",
  },
  {
    id: "mock-home-seattle",
    name: "屋顶咖啡屋 · 花园房",
    cityName: "Seattle",
    placeName: "Capitol Hill",
    hostNickname: "Yunqi",
    coverUrl: "/static/explore/living.jpg",
  },
];

const feed = ref<ExploreFeed | null>(null);
const failed = ref(false);
const pending = ref(false);
const pageHeight = ref(0);
const statusBarHeight = ref(20);
let loading = false;

const wantedCities = computed(() => {
  const items = (feed.value?.wantedCities.items ?? []).slice(0, 2);
  return items.length > 0 ? items : WANTED_CITY_MOCK;
});
const womenHomes = computed(() => {
  const items = (feed.value?.womenSafeHomes.items ?? []).slice(0, 2);
  return items.length > 0 ? items : WOMEN_HOME_MOCK;
});
const discoverHomes = computed(() => {
  const items = (feed.value?.discoverHomes.items ?? []).slice(0, 2);
  return items.length > 0 ? items : DISCOVER_HOME_MOCK;
});

const showWanted = computed(() => wantedCities.value.length > 0);
const showWomen = computed(() => womenHomes.value.length > 0);
const showDiscover = computed(() => discoverHomes.value.length > 0);
const livingItem = computed(() => feed.value?.livingInCity.item ?? null);
const livingCover = computed(() => httpsCover(livingItem.value?.imageKey));
const stiry = computed(() => {
  const real = feed.value?.stories.stiry ?? feed.value?.stories.items?.[0] ?? null;
  return real ?? STIRY_MOCK;
});
const weekendCard = computed(() => {
  const card = feed.value?.stories.weekend ?? feed.value?.weekend ?? null;
  if (card && card.visible !== false) return card;
  return WEEKEND_MOCK;
});
const showWeekend = computed(() => weekendCard.value != null);

const departureName = computed(() => weekendCard.value?.departureCity?.cityName?.trim() || "");
const arrivalName = computed(() => weekendCard.value?.arrivalCity?.cityName?.trim() || "");
const livingDaysLabel = computed(() => {
  const days = weekendCard.value?.livingDays;
  return typeof days === "number" ? `${days} Living Days` : "";
});

function readWindow() {
  const info = uni.getSystemInfoSync();
  pageHeight.value = info.windowHeight;
  statusBarHeight.value = info.statusBarHeight || 20;
}

function cityCover(url: string | null | undefined) {
  if (url?.startsWith("/static/")) return url;
  return httpsCover(url);
}

function joinParts(parts: Array<string | null | undefined>) {
  return parts
    .map((part) => part?.trim() ?? "")
    .filter((part) => part.length > 0)
    .join(" · ");
}

function livingWho(item: ExploreLivingInCityCard) {
  return item.cityName.trim();
}

function storyWho(story: ExploreStoryCard) {
  return joinParts([story.memberName, story.cityName]);
}

function stirySentence(story: ExploreStoryCard) {
  const title = story.title.trim();
  const quote = story.quote.trim();
  if (!title) return quote;
  if (!quote || quote.startsWith(title)) return quote || title;
  const joiner = /[，。！？,.!?]$/.test(title) ? "" : "，";
  return `${title}${joiner}${quote}`;
}

function womenMeta(home: ExploreWomenSafeCard) {
  return joinParts([home.cityName, home.hostLabel, home.homeTypeLabel]);
}

function discoverMeta(home: ExploreDiscoverCard) {
  return joinParts([home.cityName, home.placeName, home.hostNickname]);
}

function stay() {
  // 本期卡片和「阅读故事」留在探索页。女性友好空间、发现可交换的家的「全部」也先不跳转。
}

function openCities() {
  uni.navigateTo({ url: "/pages/explore/cities" });
}

async function load() {
  if (loading) return;
  loading = true;
  pending.value = feed.value == null;
  try {
    feed.value = await getExploreFeed();
    failed.value = false;
  } catch {
    failed.value = feed.value == null;
  } finally {
    loading = false;
    pending.value = false;
  }
}

readWindow();

onShow(() => {
  readWindow();
  void load();
});
</script>

<style lang="scss">
.page {
  background-color: #f4f4f5;
}

.page__scroll {
  height: 100%;
}

.hero {
  position: relative;
  height: 627rpx;
  overflow: hidden;
}

.hero__bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.hero__copy {
  position: relative;
  z-index: 1;
  padding-right: 40rpx;
  padding-left: 40rpx;
}

.hero__spacer {
  height: 160rpx;
}

.hero__titles {
  display: flex;
  align-items: baseline;
}

.hero__en,
.hero__zh {
  color: #ffffff;
  font-size: 61rpx;
  line-height: 1;
  letter-spacing: 0.135em;
}

.hero__en {
  font-family: "Source Han Serif SC", "Songti SC", "STSong", serif;
  font-weight: 900;
}

.hero__zh {
  margin-left: 62rpx;
  font-family: "HarmonyOS Sans", "PingFang SC", sans-serif;
  font-weight: 700;
}

.hero__sub {
  display: block;
  margin-top: 11rpx;
  color: #ffffff;
  font-size: 16rpx;
  font-weight: 600;
  line-height: 1;
}

.sheet {
  position: relative;
  z-index: 1;
  margin-top: -63rpx;
  padding: 56rpx 40rpx 48rpx;
  border-radius: 30rpx 30rpx 0 0;
  background-color: #f4f4f5;
}

.block + .block {
  margin-top: 70rpx;
}

.head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}

.title {
  color: #232423;
  font-size: 35rpx;
  font-weight: 600;
  line-height: 1;
}

.lead {
  display: block;
  margin-top: 19rpx;
  color: #999999;
  font-size: 20rpx;
  font-weight: 600;
  line-height: 1.2;
}

.all {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 137rpx;
  height: 46rpx;
  border-radius: 23rpx;
  background-color: #232423;
}

.all__text {
  color: #ffffff;
  font-size: 19rpx;
  line-height: 1;
  letter-spacing: 0.09em;
}

.cards {
  display: flex;
  margin-top: 36rpx;
}

.card {
  width: 327rpx;
}

.card + .card {
  margin-left: 16rpx;
}

.photo {
  position: relative;
  overflow: hidden;
  background-color: #d8d8d8;
}

.photo--city {
  height: 207rpx;
  border-radius: 13rpx;
}

.photo--home {
  height: 193rpx;
  border-radius: 13rpx;
}

.photo__img {
  width: 100%;
  height: 100%;
}

.name {
  display: block;
  margin-top: 21rpx;
  color: #232423;
  font-size: 25rpx;
  font-weight: 600;
  line-height: 1.2;
}

.meta {
  display: block;
  margin-top: 17rpx;
  color: #999999;
  font-size: 20rpx;
  font-weight: 400;
  line-height: 1.2;
}

.badge {
  position: absolute;
  top: 13rpx;
  left: 13rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 107rpx;
  height: 33rpx;
  border-radius: 16rpx;
  background-color: rgba(255, 136, 136, 0.5);
}

.badge__text {
  color: #fefefe;
  font-size: 20rpx;
  line-height: 1;
}

.split {
  display: flex;
  align-items: stretch;
  margin-top: 36rpx;
}

.split__copy {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  width: 233rpx;
  min-height: 280rpx;
  padding-top: 10rpx;
}

.split--story .split__copy {
  width: 260rpx;
}

.split--text .split__copy {
  width: auto;
  min-height: 0;
}

.en {
  color: #999999;
  font-size: 20rpx;
  font-weight: 600;
  line-height: 1;
}

.story__title {
  display: block;
  margin-top: 20rpx;
  color: #232423;
  font-size: 32rpx;
  font-weight: 700;
  line-height: 1.2;
}

.story__quote {
  display: block;
  margin-top: 16rpx;
  color: #232423;
  font-size: 20rpx;
  font-weight: 700;
  line-height: 1.45;
}

.story__quote--soft {
  color: #999999;
  font-size: 17rpx;
  font-weight: 400;
}

.story__who {
  color: #232423;
  font-size: 20rpx;
  font-weight: 600;
  line-height: 1.2;
}

.person {
  display: flex;
  align-items: center;
  margin-top: 20rpx;
}

.person .story__who {
  margin-left: 16rpx;
}

.avatar {
  flex-shrink: 0;
  width: 57rpx;
  height: 57rpx;
  border: 2rpx solid #ffffff;
  border-radius: 50%;
  background-color: #d8d8d8;
}

.split__photo {
  width: 310rpx;
  height: 280rpx;
  margin-left: 125rpx;
  border-radius: 9rpx;
  background-color: #d8d8d8;
}

.weekend {
  position: relative;
  overflow: hidden;
  width: 328rpx;
  min-height: 290rpx;
  margin-left: 81rpx;
  border-radius: 11rpx;
  background-color: #d8d8d8;
}

.weekend--solo {
  width: 100%;
  margin-top: 36rpx;
  margin-left: 0;
}

.weekend__bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0.5;
}

.weekend__body {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  min-height: 290rpx;
  padding: 25rpx 25rpx 20rpx;
  box-sizing: border-box;
}

.weekend__line {
  display: block;
  margin-top: 20rpx;
  color: #999999;
  font-size: 20rpx;
  font-weight: 600;
  line-height: 1.3;
}

.route {
  display: flex;
  align-items: center;
  margin-top: 26rpx;
}

.route__city {
  color: #232423;
  font-size: 20rpx;
  font-weight: 700;
  line-height: 1;
}

.days {
  align-self: flex-start;
  margin-top: 28rpx;
  padding: 6rpx 10rpx;
  border-radius: 13rpx;
  background-color: #e6e6e6;
  color: #808080;
  font-size: 16rpx;
  line-height: 1;
}

.read {
  display: flex;
  align-items: center;
  margin-top: auto;
  padding-top: 24rpx;
}

.read__text {
  color: #232423;
  font-size: 16rpx;
  line-height: 1;
  letter-spacing: 0.09em;
}

.arrow {
  display: flex;
  align-items: center;
  margin-left: 8rpx;
}

.arrow__line {
  width: 16rpx;
  height: 2rpx;
  background-color: #232423;
}

.arrow__head {
  width: 8rpx;
  height: 8rpx;
  margin-left: -2rpx;
  border-top: 2rpx solid #232423;
  border-right: 2rpx solid #232423;
  transform: rotate(45deg);
}

.arrow--light .arrow__line {
  background-color: #ffffff;
}

.arrow--light .arrow__head {
  border-top-color: #ffffff;
  border-right-color: #ffffff;
}

.state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
}

.state__text {
  margin-bottom: 32rpx;
  color: #232423;
  font-size: 28rpx;
}
</style>
