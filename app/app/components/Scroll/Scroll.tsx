import { useThemeContext } from "@/app/hooks";
import { FC, PropsWithChildren, useRef, useState } from "react";
import {
  GestureResponderEvent,
  Keyboard,
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import {
  REFRESH_THRESHOLD,
  TOUCH_ADDITIONAL_REFRESH_THRESHOLD,
} from "@/app/constants/pagination";
import { Icon } from "../Icon";
import { AppTheme } from "@/app/constants/theme";

type ScrollProps = {
  gapSize?: "small" | "large";
  keyboardPersist?: "never" | "handled" | "always";
  centerContent?: boolean;
  hasMore?: boolean;
  isLoadingMore?: boolean;
  isRefreshing?: boolean;
  onRefresh?: (isTopRefresh?: boolean) => void;
  manualBottomRefresh?: boolean;
  manualTopRefresh?: boolean;
};

const PULL_CIRCLE_SIZE = 40;

export const Scroll: FC<PropsWithChildren<ScrollProps>> = ({
  children,
  gapSize = "large",
  keyboardPersist = "handled",
  centerContent = false,
  hasMore = false,
  isLoadingMore = false,
  isRefreshing = false,
  onRefresh,
  manualBottomRefresh = false,
  manualTopRefresh = false,
}) => {
  const size = gapSize === "large" ? 5 : 2;

  const theme = useThemeContext();

  const [pullAmount, setPullAmount] = useState(0);
  const [isTouched, setIsTouched] = useState(false);

  const [layoutHeight, setLayoutHeight] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);

  const touchStartY = useRef(0);

  const styles = useStyles(theme, size, pullAmount);
  const isBusy = isLoadingMore || isRefreshing;
  const canManualRefresh = manualBottomRefresh && !isBusy && Boolean(onRefresh);

  const handleScrollBeginDrag = () => {
    setIsTouched(true);
  };

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;

    const scrollBottom = layoutMeasurement.height + contentOffset.y;
    const actualContentHeight = contentSize.height;
    const overScroll = scrollBottom - actualContentHeight + REFRESH_THRESHOLD;

    if (canManualRefresh) {
      if (overScroll > 0) {
        setPullAmount(Math.min(overScroll, REFRESH_THRESHOLD));
      } else {
        setPullAmount(0);
      }
    }

    if (hasMore && !isBusy && onRefresh) {
      const isCloseToBottom =
        scrollBottom >= actualContentHeight - layoutMeasurement.height;
      if (isCloseToBottom) {
        onRefresh(false);
      }
    }
  };

  const touchEnd = () => {
    setIsTouched(false);

    const triggerThreshold =
      REFRESH_THRESHOLD - TOUCH_ADDITIONAL_REFRESH_THRESHOLD;

    if (canManualRefresh && onRefresh && pullAmount >= triggerThreshold) {
      onRefresh(false);
    }

    setPullAmount(0);
  };

  const handleScrollEndDrag = () => {
    touchEnd();
  };

  const handleTouchStart = (e: GestureResponderEvent) => {
    Keyboard.dismiss();
    setIsTouched(true);
    touchStartY.current = e.nativeEvent.pageY;
  };

  const handleTouchMove = (e: GestureResponderEvent) => {
    const currentY = e.nativeEvent.pageY;

    if (canManualRefresh) {
      const upDelta =
        touchStartY.current - currentY - TOUCH_ADDITIONAL_REFRESH_THRESHOLD;
      if (upDelta > 0) {
        setPullAmount(Math.min(upDelta, REFRESH_THRESHOLD));
      } else {
        setPullAmount(0);
      }
    }
  };

  const handleTouchEnd = () => {
    touchEnd();
  };

  const onLayout = (e: LayoutChangeEvent) => {
    const height = e.nativeEvent.layout.height;
    setLayoutHeight(height);
  };

  const onContentSizeChange = (_w: number, h: number) => {
    setContentHeight(h);
  };

  const progress = pullAmount / REFRESH_THRESHOLD;

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollView,
          centerContent && { justifyContent: "center" },
        ]}
        refreshControl={
          manualTopRefresh && onRefresh ? (
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={() => onRefresh(true)}
              enabled={!isBusy}
              tintColor={theme.colors["text-success"]}
              colors={[theme.colors["text-success"]]}
              progressBackgroundColor={theme.colors["background-secondary"]}
            />
          ) : undefined
        }
        onScroll={handleScroll}
        onScrollBeginDrag={handleScrollBeginDrag}
        onScrollEndDrag={handleScrollEndDrag}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onLayout={onLayout}
        onContentSizeChange={onContentSizeChange}
        keyboardDismissMode="on-drag"
        scrollEventThrottle={16}
        keyboardShouldPersistTaps={keyboardPersist}
        showsVerticalScrollIndicator={false}
        alwaysBounceVertical={true}
        bounces={true}
      >
        <View
          style={[
            styles.content,
            centerContent && { justifyContent: "center" },
          ]}
          onStartShouldSetResponder={() => true}
        >
          {children}
        </View>
        {isTouched && canManualRefresh && contentHeight > layoutHeight && (
          <View style={{ height: REFRESH_THRESHOLD }} />
        )}
        {isTouched && canManualRefresh && (
          <View style={styles.pullUpContainer}>
            <View
              style={[
                styles.pullCircle,
                {
                  transform: [
                    { rotateZ: `${progress * 360}deg` },
                    { scale: 0.5 + progress * 0.5 },
                  ],
                  opacity: 0.5 + progress * 0.5,
                },
              ]}
            >
              <Icon
                icon="RotateRight"
                size="large"
              />
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const useStyles = (theme: AppTheme, gapSize: number, pullAmount: number) => {
  return StyleSheet.create({
    container: {
      flex: 1,
    },
    scrollView: {
      flexGrow: 1,
    },
    content: {
      flexGrow: 1,
      gap: theme.spacing(gapSize),
    },
    pullUpContainer: {
      height: REFRESH_THRESHOLD,
      justifyContent: "center",
      alignItems: "center",
      position: "absolute",
      width: "100%",
      bottom: -REFRESH_THRESHOLD,
      transform: [{ translateY: -pullAmount }],
    },
    pullCircle: {
      width: PULL_CIRCLE_SIZE,
      height: PULL_CIRCLE_SIZE,
      borderRadius: PULL_CIRCLE_SIZE / 2,
      backgroundColor: theme.colors["background-secondary"],
      justifyContent: "center",
      alignItems: "center",
    },
  });
};

export default Scroll;
