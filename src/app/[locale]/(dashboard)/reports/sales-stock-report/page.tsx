"use client";
import { useState } from "react";
import dayjs from "dayjs";
import { DatePicker, Input, Radio, Select, Table } from "antd";
import type { ColumnsType } from "antd/es/table";
import GbHeader from "@/components/ui/dashboard/GbHeader";
import { useHistoricalStockQuery } from "@/redux/api/inventoryApi";
import { useLoadAllWarehouseOptionsQuery } from "@/redux/api/warehouse";
import { useLoadAllCategoryOptionsQuery } from "@/redux/api/categoryApi";

interface SalesStockRow {
  productId: string;
  category: string;
  sku: string;
  productName: string;
  openingStock: number;
  stockIn: number;
  soldQuantity: number;
  salesAmount: number;
  closingStock: number;
  unitCost: number;
}

export default function SalesStockReportPage() {
  const [mode, setMode] = useState<"daily" | "monthly">("daily"); const [date, setDate] = useState(dayjs()); const [warehouseId, setWarehouseId] = useState<string>(); const [categoryId, setCategoryId] = useState<string>(); const [searchTerm, setSearchTerm] = useState("");
  const startDate = (mode === "monthly" ? date.startOf("month") : date).format("YYYY-MM-DD"); const endDate = (mode === "monthly" ? date.endOf("month") : date).format("YYYY-MM-DD");
  const { data: warehouses } = useLoadAllWarehouseOptionsQuery(undefined); const { data: categories } = useLoadAllCategoryOptionsQuery(undefined); const { data, isFetching } = useHistoricalStockQuery({ startDate, endDate, warehouseId, categoryId, searchTerm }); const rows: SalesStockRow[] = data?.data || [];
  const columns: ColumnsType<SalesStockRow> = [{title:"Category",dataIndex:"category"},{title:"SKU",dataIndex:"sku"},{title:"Product",dataIndex:"productName"},{title:"Opening Qty",dataIndex:"openingStock",align:"right" as const},{title:"New Stock In",dataIndex:"stockIn",align:"right" as const},{title:"Total Available",key:"available",align:"right" as const,render:(_,r)=>r.openingStock+r.stockIn},{title:"Sold Qty",dataIndex:"soldQuantity",align:"right" as const},{title:"Sales Amount (৳)",dataIndex:"salesAmount",align:"right" as const,render:v=>Number(v).toLocaleString()},{title:"Closing Qty",dataIndex:"closingStock",align:"right" as const},{title:"Closing Stock Amount (৳)",key:"amount",align:"right" as const,render:(_,r)=>(r.closingStock*r.unitCost).toLocaleString()},{title:"Unit Cost (৳)",dataIndex:"unitCost",align:"right" as const}];
  return <div className="p-4"><GbHeader title="Sales & Stock Report" /><div className="mt-4 rounded-lg border bg-white"><div className="flex flex-wrap gap-3 border-b p-4"><Radio.Group value={mode} onChange={e => setMode(e.target.value)}><Radio.Button value="daily">Date Wise</Radio.Button><Radio.Button value="monthly">Month Wise</Radio.Button></Radio.Group><DatePicker picker={mode === "monthly" ? "month" : "date"} value={date} onChange={v => v && setDate(v)} allowClear={false} /><Select className="w-52" placeholder="All warehouses" allowClear value={warehouseId} onChange={setWarehouseId} options={warehouses?.data || []} /><Select className="w-52" placeholder="All categories" allowClear value={categoryId} onChange={setCategoryId} options={categories?.data || []} /><Input className="w-64" placeholder="Product name or SKU" allowClear value={searchTerm} onChange={e => setSearchTerm(e.target.value)} /></div><Table loading={isFetching} dataSource={rows} rowKey="productId" pagination={{ pageSize: 25 }} scroll={{ x: 1150 }} columns={columns} /></div></div>;
}
