"use client";
import { productSeoPath } from "@/lib/seo-product-url";

import { formatDateMonthYear, t } from "@/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useSelector } from "react-redux";
import { useEffect, useState } from "react";
import { getNotificationList } from "@/utils/api";
import Pagination from "@/components/Common/Pagination";
import NoData from "@/components/EmptyStates/NoData";
import NotificationSkeleton from "./NotificationSkeleton";
import CustomImage from "@/components/Common/CustomImage";
import { userSignUpData } from "@/redux/reducer/authSlice";
import { useNavigate } from "@/components/Common/useNavigate";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { BellRing } from "lucide-react";

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const userData = useSelector(userSignUpData);
  const { navigate } = useNavigate();

  const fetchNotificationData = async (page) => {
    try {
      setIsLoading(true);
      const response = await getNotificationList.getNotification({ page });
      if (response?.data?.error === false) {
        setNotifications(response?.data?.data?.data || []);
        setTotalPages(response?.data?.data?.last_page || 0);
      } else {
        toast.error(response?.data?.message || "Failed to load notifications");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Failed to load notifications");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNotificationData(currentPage);
  }, [currentPage]);

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleNotificationClick = (notification) => {
    if (notification?.item?.slug) {
      const currentUserId = userData?.id;
      const notificationUserId = notification?.item?.user_id;

      if (currentUserId == notificationUserId) {
        navigate(`/my-listing/${notification.item.slug}`);
      } else {
        navigate(productSeoPath(notification.item));
      }
    }
  };

  return (
    <div className="cah-notifications-page">
      <div className="cah-notifications-hero">
        <div>
          <span className="cah-notifications-kicker">Inbox</span>
          <h2>{t("notifications")}</h2>
          <p>
            Stay updated with alerts, ad activity and important account messages in one place.
          </p>
        </div>

        <div className="cah-notifications-counter">
          <BellRing size={18} />
          <span>
            {notifications.length} {notifications.length === 1 ? "item" : "items"}
          </span>
        </div>
      </div>

      {isLoading ? (
        <NotificationSkeleton />
      ) : notifications.length > 0 ? (
        <>
          <div className="cah-notifications-table-card">
            <Table>
              <TableHeader className="bg-muted">
                <TableRow className="text-xs sm:text-sm">
                  <TableHead className="text-black font-bold ltr:text-left rtl:text-right">
                    {t("notification")}
                  </TableHead>
                  <TableHead className="text-black font-bold text-center">
                    {t("date")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="text-xs sm:text-sm">
                {notifications.map((notification, index) => (
                  <TableRow
                    key={index}
                    className={cn(
                      "hover:bg-muted",
                      notification?.item?.slug && "cursor-pointer"
                    )}
                    onClick={() => handleNotificationClick(notification)}
                  >
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <CustomImage
                          src={notification?.image}
                          width={48}
                          height={48}
                          alt="notification icon"
                          className="w-[48px] h-[48px] object-cover rounded"
                        />
                        <div className="flex flex-col gap-1">
                          <p className="font-medium">{notification.title}</p>
                          <p className="text-sm text-muted-foreground">
                            {notification.message}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      {formatDateMonthYear(notification.created_at)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <Pagination
            className="mt-7"
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </>
      ) : (
        <div className="cah-notifications-empty-card">
          <NoData name={t("notifications")} />
        </div>
      )}
    </div>
  );
};

export default Notifications;