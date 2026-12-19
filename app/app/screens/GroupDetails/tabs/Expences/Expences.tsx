import React, { FC } from "react";
import { StyleSheet, View } from "react-native";
import { GroupBillSummary } from "@/app/types";
import { LayoutProvider } from "@/app/providers";
import { useGroupContext, useTranslations } from "@/app/hooks";
import { useParentGoBack } from "../hooks";
import {
  ListItem,
  LoadingWrapper,
  NavBar,
  Scroll,
  Typography,
} from "@/app/components";

const getBillKey = (bill: GroupBillSummary, index: number): string =>
  `${bill.name}-${bill.currency}-${index}`;

export const Expences: FC = () => {
  const translations = useTranslations();
  const handleBackPress = useParentGoBack();

  const { groupDetails, isLoading } = useGroupContext();

  const bills = groupDetails?.bills ?? [];

  return (
    <LayoutProvider
      navbar={
        <NavBar
          text={translations["groupDetails"]}
          onBackPress={handleBackPress}
        />
      }
    >
      <LoadingWrapper isLoading={isLoading}>
        <View style={styles.container}>
          <Scroll>
            {bills.length === 0 ? (
              <Typography text="No bills loaded yet." />
            ) : (
              <View style={styles.list}>
                {bills.map((bill: any, index: any) => (
                  <ListItem
                    key={getBillKey(bill, index)}
                    onPress={() => {}}
                  >
                    <View style={styles.row}>
                      <Typography text={bill.name} />
                      <Typography
                        text={`${bill.totalAmount.toFixed(2)} ${bill.currency}`}
                      />
                    </View>
                  </ListItem>
                ))}
              </View>
            )}
          </Scroll>
        </View>
      </LoadingWrapper>
    </LayoutProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    gap: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
});

export default Expences;
