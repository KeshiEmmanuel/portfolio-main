import DatePicker from "../components/DataPicker";

const menuItems = [
  { icon: "/reschedule.svg", label: "Reschedule" },
  { icon: "/Vector.svg", label: "Confirm" },
  { icon: "/cancel.svg", label: "Cancel" },
];

export const DataPickerUI = () => {
  return (
    <section className="font-primary flex min-h-screen w-full justify-center overflow-x-hidden pt-[10vh]">
      <div className="flex w-full max-w-[452px] flex-col">
        {/* layer 1 (back): date picker */}
        <DatePicker />

        {/* pulled up 20px so the bar sits on top of the picker's bottom edge */}
        <div className="relative -mt-[20px]">
          {/* layer 2 (middle): Old / New bar */}
          <div
            className="relative z-10 flex h-[120px] w-full items-start border border-[#DCD9DE] bg-[#FBFAFC] p-[10px] text-[14px]"
            style={{
              borderTopLeftRadius: "12px",
              borderTopRightRadius: "12px",
            }}
          >
            <div className="flex w-full items-end justify-between">
              <div className="flex items-end gap-[10px]">
                <div>
                  <span className="text-[#716F73]">Old</span>
                  <div className="flex items-center gap-1 rounded bg-[#F1F0F2] px-2 py-0.5 text-[#535254]">
                    <div>12/01/26</div>
                    <div className="h-[9px] w-0.5 rounded-full bg-[#BCBABF]" />
                    <div>10:30</div>
                  </div>
                </div>

                <span className="text-[#716F73]">to</span>

                <div>
                  <span className="text-[#716F73]">New</span>
                  <div className="flex items-center gap-1 rounded bg-[#F1F0F2] px-2 py-0.5 text-[#535254]">
                    Select Date
                  </div>
                </div>
              </div>

              <button className="confirm-btn">Confirm</button>
            </div>
          </div>

          {/* layer 3 (front): action menu, pulled up 64px over the bar */}
          <div
            className="gshadow relative z-30 -mt-[52px] flex w-full flex-col bg-white"
            style={{
              borderTopLeftRadius: "12px",
              borderTopRightRadius: "12px",
              paddingBlock: "6px 2px",
              paddingInline: "6px",
              gap: "2px",
            }}
          >
            {menuItems.map(({ icon, label }) => (
              <button
                key={label}
                className="flex h-[36px] items-center px-2 hover:bg-[#f1f0f2]"
                style={{ borderRadius: "8px", gap: "6px" }}
              >
                <img src={icon} alt={label.toLowerCase()} className="h-3 w-3" />
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
