"use client";

import { useMemo, useState } from "react";
import dayjs from "dayjs";
import { DatePicker, Input, Select, Table, Tag } from "antd";
import GbHeader from "@/components/ui/dashboard/GbHeader";
import { useHistoricalStockQuery } from "@/redux/api/inventoryApi";
import { useLoadAllWarehouseOptionsQuery } from "@/redux/api/warehouse";

export default function HistoricalStockPage() {
  const [date, setDate] = useState(dayjs().format("YYYY-MM-DD"));
  const [warehouseId, setWarehouseId] = useState<string>();
  const [searchTerm, setSearchTerm] = useState("");
  const { data: warehouses } = useLoadAllWarehouseOptionsQuery(undefined);
  const { data, isFetching } = useHistoricalStockQuery({ date, warehouseId, searchTerm });
  const rows = data?.data || [];
  const totals = useMemo(() => rows.reduce((sum: any, row: any) => ({
    opening: sum.opening + Number(row.openingStock || 0),
    in: sum.in + Number(row.stockIn || 0),
    out: sum.out + Number(row.stockOut || 0),
    closing: sum.closing + Number(row.closingStock || 0),
  }), { opening: 0, in: 0, out: 0, closing: 0 }), [rows]);

  return (
    <div className="p-4">
      <GbHeader title="Historical Stock Report" />
      <div className="mt-4 rounded-lg border bg-white">
        <div className="flex flex-wrap items-center gap-3 border-b p-4">
          <DatePicker value={dayjs(date)} allowClear={false} onChange={(value) => value && setDate(value.format("YYYY-MM-DD"))} />
          <Select className="w-56" allowClear placeholder="All warehouses" value={warehouseId} onChange={setWarehouseId}
            options={warehouses?.data || []} />
          <Input className="w-72" allowClear placeholder="Search product name or SKU" value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} />
          <span className="text-sm text-gray-500">Stock position for {dayjs(date).format("DD MMM YYYY")}</span>
        </div>
        <div className="grid grid-cols-2 gap-3 border-b p-4 md:grid-cols-4">
          {[["Opening Stock", totals.opening, "blue"], ["Stock In", totals.in, "green"], ["Stock Out", totals.out, "red"], ["Closing Stock", totals.closing, "purple"]].map(([label, value, color]) => (
            <div key={String(label)} className="rounded border p-3"><p className="text-xs text-gray-500">{label}</p><Tag color={String(color)} className="mt-1 text-base">{Number(value).toLocaleString()}</Tag></div>
          ))}
        </div>
        <Table loading={isFetching} dataSource={rows} rowKey="productId" pagination={{ pageSize: 25 }} scroll={{ x: 850 }} columns={[
          { title: "SKU", dataIndex: "sku", width: 150, render: (value) => <span className="font-mono">{value || "N/A"}</span> },
          { title: "Product", dataIndex: "productName" },
          { title: "Opening Stock", dataIndex: "openingStock", align: "right" as const },
          { title: "Stock In", dataIndex: "stockIn", align: "right" as const, render: (value) => <span className="text-emerald-700">+{value}</span> },
          { title: "Stock Out", dataIndex: "stockOut", align: "right" as const, render: (value) => <span className="text-rose-700">-{value}</span> },
          { title: "Closing Stock", dataIndex: "closingStock", align: "right" as const, render: (value) => <b>{value}</b> },
        ]} />
      </div>
    </div>
  );
}
