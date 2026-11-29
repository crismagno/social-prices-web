"use client";

import { useState } from "react";

import { Modal, Tag } from "antd";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import {
  LogoutOutlined,
  MessageOutlined,
  TeamOutlined,
  UserOutlined,
} from "@ant-design/icons";

import useLanguageData from "../../../../data/context/language/useLanguageData";
import useManagerAuthData from "../../../../data/context/managerAuth/useManagerAuthData";
import ManagersEnum from "../../../../shared/business/managers/managers.enum";
import Urls from "../../../../shared/common/routes-app/routes-app";
import { Logo1 } from "../../../common/Logo/Logo1";

const ManagerSidebar: React.FC = () => {
  const { t } = useLanguageData();

  const { manager } = useManagerAuthData();

  const [showLogoutModal, setShowLogoutModal] = useState<boolean>(false);

  const pathname: string = usePathname();

  const router = useRouter();

  if (!manager) {
    return null;
  }

  const items = [
    {
      url: Urls.MANAGER_MANAGERS,
      label: t("manager.managers"),
      icon: <TeamOutlined />,
    },
    {
      url: Urls.MANAGER_USERS,
      label: t("manager.users"),
      icon: <UserOutlined />,
    },
    {
      url: Urls.MANAGER_FEEDBACKS,
      label: t("manager.feedbacks"),
      icon: <MessageOutlined />,
    },
  ];

  return (
    <>
      <aside
        className="w-64 shrink-0 min-h-screen bg-white dark:bg-gray-900 shadow-lg
          flex flex-col justify-between sticky top-0"
      >
        <div>
          <div className="flex flex-col items-center py-6 border-b border-gray-100 dark:border-gray-800">
            <Logo1 size={60} className="m-0" />

            <span className="text-sm font-semibold text-gray-600 dark:text-gray-300 mt-2">
              {t("manager.panel")}
            </span>
          </div>

          <nav className="flex flex-col mt-4">
            {items.map((item) => {
              const isActive: boolean = pathname?.startsWith(item.url);

              return (
                <Link
                  key={item.url}
                  href={item.url}
                  className={`flex flex-row items-center gap-3 px-6 py-3 text-sm
                    transition-colors
                    ${
                      isActive
                        ? "bg-blue-50 text-blue-600 border-r-4 border-blue-500 font-semibold dark:bg-blue-500/20 dark:text-blue-300"
                        : "text-gray-600 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800"
                    }`}
                >
                  {item.icon}
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-gray-100 dark:border-gray-800 p-4">
          <div className="flex flex-col mb-3">
            <span className="text-sm font-semibold text-gray-700 dark:text-gray-200 truncate">
              {manager.name}
            </span>

            <span className="text-xs text-gray-400 dark:text-gray-500 truncate">
              {manager.email}
            </span>

            <div className="mt-2">
              <Tag color={ManagersEnum.LevelColors[manager.level]}>
                {t(ManagersEnum.LevelLabels[manager.level])}
              </Tag>

              {manager.isMain && <Tag color="gold">{t("manager.isMain")}</Tag>}
            </div>
          </div>

          <button
            className="flex flex-row items-center gap-2 text-sm text-red-600
              hover:text-red-700 cursor-pointer"
            onClick={() => setShowLogoutModal(true)}
            type="button"
          >
            <LogoutOutlined />
            {t("manager.logout")}
          </button>
        </div>
      </aside>

      <Modal
        open={showLogoutModal}
        title={t("manager.logout")}
        destroyOnHidden
        onCancel={() => setShowLogoutModal(false)}
        onOk={() => router.push(Urls.MANAGER_LOGOUT)}
        okText={t("manager.yes")}
        cancelText={t("manager.no")}
      >
        {t("manager.logoutConfirm")}
      </Modal>
    </>
  );
};

export default ManagerSidebar;
