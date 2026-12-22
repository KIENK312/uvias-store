import { AnimatePresence, motion } from "framer-motion";
import { Ruler, X } from "lucide-react";
import { useStore } from "../context/StoreContext";

const SIZE_ROWS = [
  { size: "M", length: "61 cm", width: "60 cm", sleeve: "17 cm", height: "< 170 cm", weight: "< 65 kg" },
  { size: "L", length: "67 cm", width: "65 cm", sleeve: "18 cm", height: "< 180 cm", weight: "< 80 kg" },
  { size: "XL", length: "70 cm", width: "68 cm", sleeve: "19 cm", height: "> 180 cm", weight: "> 80 kg" },
];

export function SizeChartModal() {
  const { isSizeChartOpen, setSizeChartOpen } = useStore();

  return (
    <AnimatePresence>
      {isSizeChartOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSizeChartOpen(false)}
            className="absolute inset-0 bg-black/50 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            className="relative z-10 w-full max-w-xl rounded-2xl bg-[#FAFAF8] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E5E3DC] pb-4">
              <div className="flex items-center gap-2">
                <Ruler className="h-5 w-5 text-[#D92B2B]" />
                <h3 className="font-display text-lg font-bold">
                  Bảng size Form Boxy — UVIAS VietNam
                </h3>
              </div>
              <button
                onClick={() => setSizeChartOpen(false)}
                className="rounded-full p-1.5 hover:bg-[#F2F1EC]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E5E3DC] text-xs uppercase text-[#5E5C57]">
                    <th className="py-2.5 pr-3 font-semibold">Size</th>
                    <th className="py-2.5 pr-3 font-semibold">Dài áo</th>
                    <th className="py-2.5 pr-3 font-semibold">Ngang áo</th>
                    <th className="py-2.5 pr-3 font-semibold">Dài tay</th>
                    <th className="py-2.5 pr-3 font-semibold">Chiều cao</th>
                    <th className="py-2.5 font-semibold">Cân nặng</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E3DC] tabular-nums">
                  {SIZE_ROWS.map((row) => (
                    <tr key={row.size} className="hover:bg-[#F2F1EC]/60">
                      <td className="py-3 pr-3 font-display font-bold text-[#D92B2B]">
                        {row.size}
                      </td>
                      <td className="py-3 pr-3">{row.length}</td>
                      <td className="py-3 pr-3">{row.width}</td>
                      <td className="py-3 pr-3">{row.sleeve}</td>
                      <td className="py-3 pr-3">{row.height}</td>
                      <td className="py-3">{row.weight}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-5 rounded-xl bg-[#F2F1EC] p-4 text-xs leading-relaxed text-[#5E5C57]">
              <p className="font-semibold text-[#111110]">Gợi ý chọn size từ UVIAS:</p>
              <p className="mt-1">
                Mẫu cao <strong>1m78</strong> mặc <strong>Size L</strong> lên dáng
                Boxy chuẩn thoải mái. Nếu thích mặc form cropped / gọn hơn có thể
                chọn <strong>Size M</strong>. Hoodie Zip 380GSM có 2 size{" "}
                <strong>M / L</strong>.
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
