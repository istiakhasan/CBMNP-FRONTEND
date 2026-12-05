"use client";
import { useMemo, useState } from "react";
import dayjs from "dayjs";
import { Button, DatePicker, Input, Modal, Radio, Select, Table } from "antd";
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

interface CategorySummaryRow {
  category: string;
  openingStock: number;
  stockIn: number;
  soldQuantity: number;
  salesAmount: number;
  closingStock: number;
  closingStockAmount: number;
}

export default function SalesStockReportPage() {
  const [mode, setMode] = useState<"daily" | "monthly">("daily"); const [date, setDate] = useState(dayjs()); const [warehouseId, setWarehouseId] = useState<string>(); const [categoryId, setCategoryId] = useState<string>(); const [searchTerm, setSearchTerm] = useState(""); const [summaryOpen, setSummaryOpen] = useState(false);
  const startDate = (mode === "monthly" ? date.startOf("month") : date).format("YYYY-MM-DD"); const endDate = (mode === "monthly" ? date.endOf("month") : date).format("YYYY-MM-DD");
  const { data: warehouses } = useLoadAllWarehouseOptionsQuery(undefined); const { data: categories } = useLoadAllCategoryOptionsQuery(undefined); const { data, isFetching } = useHistoricalStockQuery({ startDate, endDate, warehouseId, categoryId, searchTerm }); const rows: SalesStockRow[] = data?.data || [];
  const columns: ColumnsType<SalesStockRow> = [{title:"Category",dataIndex:"category"},{title:"SKU",dataIndex:"sku"},{title:"Product",dataIndex:"productName"},{title:"Opening Qty",dataIndex:"openingStock",align:"right" as const},{title:"New Stock In",dataIndex:"stockIn",align:"right" as const},{title:"Total Available",key:"available",align:"right" as const,render:(_,r)=>r.openingStock+r.stockIn},{title:"Sold Qty",dataIndex:"soldQuantity",align:"right" as const},{title:"Sales Amount (৳)",dataIndex:"salesAmount",align:"right" as const,render:v=>Number(v).toLocaleString()},{title:"Closing Qty",dataIndex:"closingStock",align:"right" as const},{title:"Closing Stock Amount (৳)",key:"amount",align:"right" as const,render:(_,r)=>(r.closingStock*r.unitCost).toLocaleString()},{title:"Unit Cost (৳)",dataIndex:"unitCost",align:"right" as const}];

  const summaryRows: CategorySummaryRow[] = useMemo(() => {
    const map = new Map<string, CategorySummaryRow>();
    for (const r of rows) {
      const key = r.category || "Uncategorized";
      const existing = map.get(key) || { category: key, openingStock: 0, stockIn: 0, soldQuantity: 0, salesAmount: 0, closingStock: 0, closingStockAmount: 0 };
      existing.openingStock += Number(r.openingStock || 0);
      existing.stockIn += Number(r.stockIn || 0);
      existing.soldQuantity += Number(r.soldQuantity || 0);
      existing.salesAmount += Number(r.salesAmount || 0);
      existing.closingStock += Number(r.closingStock || 0);
      existing.closingStockAmount += Number(r.closingStock || 0) * Number(r.unitCost || 0);
      map.set(key, existing);
    }
    return Array.from(map.values());
  }, [rows]);
  const summaryColumns: ColumnsType<CategorySummaryRow> = [{title:"Category",dataIndex:"category"},{title:"Opening Qty",dataIndex:"openingStock",align:"right" as const},{title:"New Stock In",dataIndex:"stockIn",align:"right" as const},{title:"Total Available",key:"available",align:"right" as const,render:(_,r)=>r.openingStock+r.stockIn},{title:"Sold Qty",dataIndex:"soldQuantity",align:"right" as const},{title:"Sales Amount (৳)",dataIndex:"salesAmount",align:"right" as const,render:v=>Number(v).toLocaleString()},{title:"Closing Qty",dataIndex:"closingStock",align:"right" as const},{title:"Closing Stock Amount (৳)",dataIndex:"closingStockAmount",align:"right" as const,render:v=>Number(v).toLocaleString()}];

  return <div className="p-4"><GbHeader title="Sales & Stock Report" /><div className="mt-4 rounded-lg border bg-white"><div className="flex flex-wrap items-center gap-3 border-b p-4"><Radio.Group value={mode} onChange={e => setMode(e.target.value)}><Radio.Button value="daily">Date Wise</Radio.Button><Radio.Button value="monthly">Month Wise</Radio.Button></Radio.Group><DatePicker picker={mode === "monthly" ? "month" : "date"} value={date} onChange={v => v && setDate(v)} allowClear={false} /><Select className="w-52" placeholder="All warehouses" allowClear value={warehouseId} onChange={setWarehouseId} options={warehouses?.data || []} /><Select className="w-52" placeholder="All categories" allowClear value={categoryId} onChange={setCategoryId} options={categories?.data || []} /><Input className="w-64" placeholder="Product name or SKU" allowClear value={searchTerm} onChange={e => setSearchTerm(e.target.value)} /><Button className="ml-auto" onClick={() => setSummaryOpen(true)}>Summary</Button></div><Table loading={isFetching} dataSource={rows} rowKey="productId" pagination={{ pageSize: 25 }} scroll={{ x: 1150 }} columns={columns} /></div>
    <Modal title="Category-wise Summary" open={summaryOpen} onCancel={() => setSummaryOpen(false)} footer={null} width={900}>
      <Table dataSource={summaryRows} rowKey="category" pagination={false} scroll={{ x: 850 }} columns={summaryColumns} summary={summaryRows.length > 1 ? () => {
        const total = summaryRows.reduce((acc, r) => ({
          openingStock: acc.openingStock + r.openingStock,
          stockIn: acc.stockIn + r.stockIn,
          soldQuantity: acc.soldQuantity + r.soldQuantity,
          salesAmount: acc.salesAmount + r.salesAmount,
          closingStock: acc.closingStock + r.closingStock,
          closingStockAmount: acc.closingStockAmount + r.closingStockAmount,
        }), { openingStock: 0, stockIn: 0, soldQuantity: 0, salesAmount: 0, closingStock: 0, closingStockAmount: 0 });
        return <Table.Summary.Row className="font-semibold bg-gray-50">
          <Table.Summary.Cell index={0}>Grand Total</Table.Summary.Cell>
          <Table.Summary.Cell index={1} align="right">{total.openingStock}</Table.Summary.Cell>
          <Table.Summary.Cell index={2} align="right">{total.stockIn}</Table.Summary.Cell>
          <Table.Summary.Cell index={3} align="right">{total.openingStock + total.stockIn}</Table.Summary.Cell>
          <Table.Summary.Cell index={4} align="right">{total.soldQuantity}</Table.Summary.Cell>
          <Table.Summary.Cell index={5} align="right">{total.salesAmount.toLocaleString()}</Table.Summary.Cell>
          <Table.Summary.Cell index={6} align="right">{total.closingStock}</Table.Summary.Cell>
          <Table.Summary.Cell index={7} align="right">{total.closingStockAmount.toLocaleString()}</Table.Summary.Cell>
        </Table.Summary.Row>;
      } : undefined} />
    </Modal>
  </div>;
}
