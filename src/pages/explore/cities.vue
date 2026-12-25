<template>
  <view class="page" :style="{ height: `${pageHeight}px` }">
    <scroll-view scroll-y class="page__scroll">
      <view class="hero">
        <image class="hero__bg" src="/static/explore/cities-hero.jpg" mode="aspectFill" />
        <view class="hero__shade"></view>
        <view class="back" :style="{ top: `${statusBarHeight + 8}px` }" @tap="goBack">
          <view class="back__chevron"></view>
        </view>
        <view class="hero__copy">
          <text class="hero__title">{{ heroTitle }}</text>
          <text class="hero__sub">{{ heroLead }}</text>
          <view class="search">
            <view class="search__icon">
              <view class="search__glass"></view>
              <view class="search__handle"></view>
            </view>
            <input
              v-model="keyword"
              class="search__input"
              :placeholder="searchPlaceholder"
              placeholder-class="search__placeholder"
              confirm-type="search"
              @confirm="searchNow"
            />
          </view>
        </view>
      </view>

      <view class="sheet">
        <view v-if="pending && !view" class="state state--sheet">
          <text class="state__text">加载中</text>
        </view>
        <view v-else-if="failed && !view" class="state state--sheet">
          <text class="state__text">城市列表加载失败</text>
          <view class="retry" @tap="searchNow">
            <text class="retry__text">重试</text>
          </view>
        </view>
        <template v-else-if="view">
          <template v-if="view.featured.visible">
            <text class="en">{{ view.featured.en }}</text>
            <text class="season">{{ view.featured.season }}</text>
            <view
              v-for="city in view.featured.items"
              :key="city.cityId"
              class="feature"
              @tap="stay"
            >
              <view class="feature__media">
                <image
                  v-if="coverOf(city.coverImageKey)"
                  class="feature__photo"
                  :src="coverOf(city.coverImageKey)"
                  mode="aspectFill"
                />
                <view v-if="coverOf(city.coverImageKey)" class="feature__shade"></view>
              </view>
              <text class="feature__name">{{ city.cityName }}</text>
              <text v-if="city.description" class="feature__desc">{{ city.description }}</text>
            </view>
            <text class="en en--find">{{ view.featured.find }}</text>
          </template>

          <template v-if="view.cities.visible">
            <text class="season" :class="{ 'season--list': !view.featured.visible }">
              {{ view.cities.title }}
            </text>
            <view class="grid">
              <view v-for="city in view.cities.items" :key="city.cityId" class="card" @tap="stay">
                <image
                  v-if="coverOf(city.coverImageKey)"
                  class="card__photo"
                  :src="coverOf(city.coverImageKey)"
                  mode="aspectFill"
                />
                <view v-else class="card__photo"></view>
                <text class="card__name">{{ city.cityName }}</text>
                <text v-if="city.description" class="card__desc">{{ city.description }}</text>
              </view>
            </view>
          </template>

          <view v-if="isEmpty" class="empty">
            <text class="empty__text">{{ emptyText }}</text>
          </view>
        </template>
      </view>
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { onShow } from "@dcloudio/uni-app";
import { getExploreCities, type ExploreCities } from "@/api/explore-cities";
import { httpsCover } from "@/api/explore-feed";

const FALLBACK_TITLE = "精选城市";
const FALLBACK_LEAD = "去别人的城市，生活一段时间";
const FALLBACK_PLACEHOLDER = "搜索你想去的城市";

const keyword = ref("");
const view = ref<ExploreCities | null>(null);
const pending = ref(false);
const failed = ref(false);
const pageHeight = ref(0);
const statusBarHeight = ref(20);
let seq = 0;
let debounceTimer: ReturnType<typeof setTimeout> | null = null;

const searching = computed(() => keyword.value.trim().length > 0);
const searchPlaceholder = computed(() => view.value?.searchPlaceholder || FALLBACK_PLACEHOLDER);
const heroTitle = computed(() => view.value?.featured.title || FALLBACK_TITLE);
const heroLead = computed(() => view.value?.featured.lead || FALLBACK_LEAD);
const isEmpty = computed(() => {
  if (!view.value) return false;
  return view.value.featured.items.length + view.value.cities.items.length === 0;
});
const emptyText = computed(() => (searching.value ? "没有找到这座城市" : "暂时没有可去的城市"));

function coverOf(url: string | null | undefined) {
  return httpsCover(url);
}

function trimmedName() {
  const value = keyword.value.trim();
  return value || undefined;
}

function clearDebounce() {
  if (debounceTimer) {
    clearTimeout(debounceTimer);
    debounceTimer = null;
  }
}

async function load(name?: string) {
  const current = ++seq;
  if (view.value == null) pending.value = true;
  try {
    const data = await getExploreCities(name);
    if (current !== seq) return;
    view.value = data;
    failed.value = false;
  } catch {
    if (current !== seq) return;
    failed.value = view.value == null;
  } finally {
    if (current === seq) pending.value = false;
  }
}

function searchNow() {
  clearDebounce();
  void load(trimmedName());
}

function readWindow() {
  const info = uni.getSystemInfoSync();
  pageHeight.value = info.windowHeight;
  statusBarHeight.value = info.statusBarHeight || 20;
}

function goBack() {
  uni.navigateBack();
}

function stay() {
  // 城市详情还没做，点卡片先留在本页。
}

watch(keyword, () => {
  clearDebounce();
  debounceTimer = setTimeout(() => {
    void load(trimmedName());
  }, 300);
});

readWindow();
onShow(() => {
  readWindow();
  void load(trimmedName());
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
  height: 883rpx;
  overflow: hidden;
}

.hero__bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.hero__shade {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 520rpx;
  background: linear-gradient(
    180deg,
    rgba(248, 246, 242, 0) 0%,
    rgba(137, 127, 119, 0.72) 72%,
    #897f77 100%
  );
}

.back {
  position: absolute;
  left: 48rpx;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48rpx;
  height: 48rpx;
}

.back__chevron {
  width: 16rpx;
  height: 16rpx;
  border-bottom: 3rpx solid #ffffff;
  border-left: 3rpx solid #ffffff;
  transform: rotate(45deg);
}

.hero__copy {
  position: absolute;
  right: 58rpx;
  bottom: 168rpx;
  left: 58rpx;
  z-index: 1;
}

.hero__title {
  display: block;
  color: #ffffff;
  font-size: 53rpx;
  font-weight: 600;
  line-height: 1;
}

.hero__sub {
  display: block;
  margin-top: 23rpx;
  color: #ffffff;
  font-size: 30rpx;
  font-weight: 600;
  line-height: 1;
}

.search {
  display: flex;
  align-items: center;
  height: 67rpx;
  margin-top: 40rpx;
  padding: 0 28rpx;
  border-radius: 34rpx;
  background-color: rgba(254, 250, 247, 0.5);
}

.search__icon {
  position: relative;
  flex-shrink: 0;
  width: 28rpx;
  height: 28rpx;
  margin-right: 16rpx;
}

.search__glass {
  width: 18rpx;
  height: 18rpx;
  border: 3rpx solid #ffffff;
  border-radius: 50%;
}

.search__handle {
  position: absolute;
  right: 2rpx;
  bottom: 2rpx;
  width: 10rpx;
  height: 3rpx;
  background-color: #ffffff;
  transform: rotate(45deg);
}

.search__input {
  flex: 1;
  height: 67rpx;
  color: #ffffff;
  font-size: 30rpx;
}

.search__placeholder {
  color: #ffffff;
  font-size: 30rpx;
}

.sheet {
  position: relative;
  z-index: 1;
  margin-top: -124rpx;
  padding: 120rpx 40rpx 64rpx;
  border-radius: 36rpx 36rpx 0 0;
  background-color: #f4f4f5;
}

.en {
  display: block;
  color: #232423;
  font-family: "Source Han Serif SC", "Songti SC", "STSong", serif;
  font-size: 41rpx;
  font-weight: 900;
  line-height: 1;
  letter-spacing: 0.135em;
}

.en--find {
  margin-top: 71rpx;
}

.season {
  display: block;
  margin-top: 29rpx;
  color: #999999;
  font-size: 31rpx;
  font-weight: 600;
  line-height: 1;
}

.season--list {
  margin-top: 0;
}

.feature {
  margin-top: 37rpx;
}

.feature__media {
  position: relative;
  height: 300rpx;
  overflow: hidden;
  border-radius: 13rpx;
  background-color: #d8d8d8;
}

.feature__photo {
  width: 100%;
  height: 300rpx;
}

.feature__shade {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 140rpx;
  background: linear-gradient(180deg, rgba(248, 246, 242, 0) 18%, #897f77 94%);
}

.feature__name {
  display: block;
  margin-top: 26rpx;
  color: #232423;
  font-size: 48rpx;
  font-weight: 600;
  line-height: 1;
}

.feature__desc {
  display: block;
  margin-top: 27rpx;
  color: #999999;
  font-size: 27rpx;
  font-weight: 600;
  line-height: 1;
}

.grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  margin-top: 37rpx;
}

.card {
  width: 327rpx;
  margin-bottom: 36rpx;
}

.card__photo {
  width: 327rpx;
  height: 207rpx;
  border-radius: 13rpx;
  background-color: #d8d8d8;
}

.card__name {
  display: block;
  margin-top: 21rpx;
  color: #232423;
  font-size: 25rpx;
  font-weight: 600;
  line-height: 1.2;
}

.card__desc {
  display: block;
  margin-top: 17rpx;
  color: #999999;
  font-size: 20rpx;
  line-height: 1.2;
}

.state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.state--sheet {
  min-height: 280rpx;
  padding-top: 40rpx;
}

.state__text {
  margin-bottom: 32rpx;
  color: #232423;
  font-size: 28rpx;
}

.retry {
  padding: 12rpx 32rpx;
}

.retry__text {
  color: #232423;
  font-size: 28rpx;
}

.empty {
  padding: 80rpx 0 40rpx;
  text-align: center;
}

.empty__text {
  color: #999999;
  font-size: 28rpx;
}
</style>
