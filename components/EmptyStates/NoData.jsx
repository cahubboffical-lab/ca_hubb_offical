import NoDataFound from "../../public/assets/no_data_found_illustrator.svg";
import { t } from "@/utils";
import CustomImage from "../Common/CustomImage";

const NoData = ({ name }) => {
  return (
    <div className="cah-global-empty-state text-center flex flex-col items-center justify-center gap-2 py-5 px-4">
      <div>
        <CustomImage src={NoDataFound} alt="No results found" width={140} height={140} />
      </div>
      <div className="flex flex-col gap-1">
        <h3 className="text-xl font-semibold text-[#09243e]">
          {t("no")} {name} {t("found")}
        </h3>
        <p className="text-sm text-[#64748b]">{t("sorryTryAnotherWay")}</p>
      </div>
    </div>
  );
};

export default NoData;
