import React, { FC, useMemo } from "react";
import { StyleSheet, View } from "react-native";
import { GroupBillSummary } from "@/app/types";
import { LayoutProvider } from "@/app/providers";
import { useGroupContext, useThemeContext, useTranslations } from "@/app/hooks";
import { useParentGoBack } from "../hooks";
import {
  ListItem,
  LoadingWrapper,
  NavBar,
  Scroll,
  Typography,
} from "@/app/components";
import { useFormatSectionTitle } from "./hooks/useFormatSectionTitle";
import { groupBillsByDay } from "./utils/groupBillsByDay";

const getBillKey = (bill: GroupBillSummary, index: number): string =>
  `${bill.name}-${bill.currency}-${index}`;

export const Expenses: FC = () => {
  const { groupDetails, isLoading } = useGroupContext();
  const translations = useTranslations();
  const handleBackPress = useParentGoBack();
  const formatSectionTitle = useFormatSectionTitle();

  const bills = groupDetails?.bills ?? [];
  const activeLocale = translations["locale"];

  const sections = useMemo(
    () =>
      groupBillsByDay(bills, {
        formatTitle: formatSectionTitle,
        locale: activeLocale,
      }),
    [bills, formatSectionTitle, activeLocale],
  );

  const styles = useStyles();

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
        <Scroll centerContent={sections.length === 0}>
          <View style={styles.sections}>
            {sections.map((section) => (
              <View
                key={section.key}
                style={styles.section}
              >
                <Typography text={section.title} />
                <View style={styles.list}>
                  {section.bills.map((bill, index) => (
                    <ListItem
                      key={getBillKey(bill, index)}
                      onPress={() => {}}
                    >
                      <View style={styles.row}>
                        <Typography text={bill.name} />
                        <Typography
                          text={`${Number(bill.totalAmount).toFixed(2)} ${bill.currency}`}
                        />
                      </View>
                    </ListItem>
                  ))}
                </View>
              </View>
            ))}
          </View>

          <View style={styles.footerContainer}>
            {sections.length === 0 && (
              <Typography text={translations["noBillsFound"]} />
            )}
          </View>
        </Scroll>
      </LoadingWrapper>
    </LayoutProvider>
  );
};

const useStyles = () => {
  const theme = useThemeContext();

  return StyleSheet.create({
    sections: {
      gap: theme.spacing(3),
    },
    section: {
      gap: theme.spacing(1),
    },
    list: {
      gap: theme.spacing(2),
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: theme.spacing(2),
    },
    footerContainer: {
      alignItems: "center",
      paddingVertical: theme.spacing(2),
    },
  });
};

export default Expenses;
