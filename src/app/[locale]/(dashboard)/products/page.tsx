/* eslint-disable @next/next/no-img-element */
"use client";
import { Fragment, useEffect, useState } from "react";
import GbTable from "@/components/GbTable";
import {
  Checkbox,
  CheckboxOptionType,
  Image,
  MenuProps,
  message,
  Pagination,
  Popover,
  Switch,
} from "antd";
import { useRouter, useSearchParams } from "next/navigation";
import {
  useDeleteProductByIdMutation,
  useGetAllProductQuery,
  useUpdateProductMutation,
} from "@/redux/api/productApi";
import GbDropdown from "@/components/ui/dashboard/GbDropdown";
import GbDrawer from "@/components/ui/GbDrawer";
import AddSimpleProuct from "./_component/AddSimpleProuct";
import GbHeader from "@/components/ui/dashboard/GbHeader";
import { customError } from "@/constants/variableConstant";
import StatsContainer from "./_component/StatusContainer";
import { useLocale } from "next-intl";
import { useGetUserByIdQuery } from "@/redux/api/usersApi";
import { getUserInfo } from "@/service/authService";
import OrderSearch from "@/components/OrderSearch";
const Page = () => {
  const local = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  const pageFromUrl = Math.max(1, Number(searchParams.get("page")) || 1);
  const sizeFromUrl = Math.max(1, Number(searchParams.get("limit")) || 10);
  const [updateProduct] = useUpdateProductMutation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const query: Record<string, any> = {};
  const [page, setPage] = useState<number>(pageFromUrl);
  const [size, setSize] = useState<number>(sizeFromUrl);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [rowData, setRowData] = useState<any[]>([]);

  // The page component can stay mounted when browser history restores this route.
  // Keep its local state aligned with the page and limit present in the URL.
  useEffect(() => {
    setPage(pageFromUrl);
    setSize(sizeFromUrl);
  }, [pageFromUrl, sizeFromUrl]);
  query["page"] = page;
  query["limit"] = size;
  query["searchTerm"] = searchTerm;
  query["sortBy"] = "id";
  const { data, isLoading } = useGetAllProductQuery(query, {
    refetchOnMountOrArgChange: true,
  });
  const [deleteBrandHandle] = useDeleteProductByIdMutation();
  const [open, setOpen] = useState(false);
  const userInfo: any = getUserInfo();
  const { data: userData, isLoading: getUserLoading } = useGetUserByIdQuery({
    id: userInfo?.userId,
  });
  const permission = userData?.permission?.map((item: any) => item?.label);
  // table column
  const tableColumn = [
    {
      title: "SKU",
      key: 1,
      //@ts-ignore
      render: (text, record, index) => {
        return (
          <span
            onClick={() => router.push(`/${local}/products/${record?.id}`)}
            className="color_primary cursor-pointer"
          >
            {record?.sku || "N/A"}
          </span>
        );
      },
    },
    {
      title: "Images",
      key: 2,
      //@ts-ignore
      render: (text, record, index) => {
        return (
          <Image
            height={44}
            width={44}
            src={record?.images?.length > 0 && record?.images[0]?.url}
            alt=""
          />
        );
      },
    },
    {
      title: "Name",
      key: 3,
      //@ts-ignore
      render: (text, record, index) => {
        return (
          <>
            <span
              onClick={() => router.push(`/${local}/products/${record?.id}`)}
              className="block mb-2 color_primary cursor-pointer"
            >
              {record?.name}
            </span>
            <button className="bg-[#e8f0f2] px-[8px] py-[4px] text-[#000] font-semibold">
              {record?.productType}
            </button>
          </>
        );
      },
    },
    {
      title: "Category",
      key: 4,
      align: "start",
      //@ts-ignore
      render: (text, record, index) => {
        return (
          <>
            <h1 className="">{record?.category?.label || "N/A"}</h1>
          </>
        );
      },
    },
    {
      title: "Specifications",
      key: 5,
      align: "start",
      //@ts-ignore
      render: (text, record, index) => {
        return (
          <h1 className="border-[1px] border-[#ebebeb] w-fit px-5 py-1">
            Weight :{record?.weight + record?.unit}
          </h1>
        );
      },
    },
    {
      title: "Attributes",
      key: 6,
      align: "start",
      //@ts-ignore
      render: (text, record, index) => {
        return (
          <>
            {record?.attributes?.map(
              (item: { attributeName: string; label: string }, i: number) => (
                <Fragment key={i}>
                  <span className="border-[1px] border-[#ebebeb] w-fit px-5 py-1 mr-2">
                    {item?.attributeName} :{item?.label}
                  </span>
                </Fragment>
              )
            )}
          </>
        );
      },
    },
    {
      title: "MRP",
      key: 7,
      align: "start",
      //@ts-ignore
      render: (text, record, index) => {
        return (
          <>
            {Number(record?.regularPrice) > 0 && (
              <del className="mb-[5px] block">
                BDT {record?.regularPrice || "0.00"}
              </del>
            )}
            <h1>BDT {record?.salePrice || "0.00"}</h1>
          </>
        );
      },
    },
    {
      title: "Distributor Price",
      key: 8,
      align: "start",
      //@ts-ignore
      render: (text, record, index) => {
        return (
          <>
            <h1>BDT {record?.distributionPrice || "0.00"}</h1>
          </>
        );
      },
    },
    {
      title: "Retailer Price",
      key: 9,
      align: "start",
      //@ts-ignore
      render: (text, record, index) => {
        return (
          <>
            <h1>BDT {record?.retailPrice || "0.00"}</h1>
          </>
        );
      },
    },
    {
      title: "Purchase Price",
      key: 10,
      align: "start",
      //@ts-ignore
      render: (text, record, index) => {
        return (
          <>
            <h1>BDT {record?.purchasePrice || "0.00"}</h1>
          </>
        );
      },
    },

    {
      title: "Status",
      align: "end",
      key: 11,
      render: (_: any, record: any) => (
        <div className="flex justify-end gap-[10px] text-[14px] font-[500]">
          <Switch
            size="small"
            checkedChildren="Active"
            unCheckedChildren="Inactive"
            onChange={async (a) => {
              try {
                const res = await updateProduct({
                  id: record?.id,
                  data: {
                    active: a,
                  },
                }).unwrap();
                if (res?.success) {
                  message.success(
                    `Product ${record?.name} ${
                      a ? "active" : "inactive"
                    } successfully`
                  );
                }
              } catch (error) {
                message.error(customError);
              }
            }}
            defaultChecked={record?.active}
          />
        </div>
      ),
    },
  ];
  const updateListingUrl = (nextPage: number, nextSize: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(nextPage));
    params.set("limit", String(nextSize));
    router.replace(`/${local}/products?${params.toString()}`);
  };
  const onPaginationChange = (nextPage: number, nextSize: number) => {
    setPage(nextPage);
    setSize(nextSize);
    updateListingUrl(nextPage, nextSize);
  };
  const onSelectChange = (newSelectedRowKeys: any) => {
    const selectedRows = data?.data?.filter((item: any) =>
      newSelectedRowKeys.includes(item.id)
    );
    setRowData([...selectedRows]);
    setSelectedRowKeys(newSelectedRowKeys);
  };
  const rowSelection = {
    selectedRowKeys,
    onChange: onSelectChange,
  };
  const defaultCheckedList = tableColumn.map((item: any) => item.key as string);
  const [checkedList, setCheckedList] = useState(defaultCheckedList);
  const newColumns = tableColumn.map((item: any) => ({
    ...item,
    hidden: !checkedList.includes(item.key as string),
  }));
  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
  };
  const options = tableColumn.map(({ key, title }) => ({
    label: title,
    value: key,
  }));

  const items: MenuProps["items"] = [
    {
      label: (
        <button onClick={() => setDrawerOpen(true)}>Add Simple Product</button>
      ),
      key: "0",
    },
    {
      label: (
        <button onClick={() => router.push(`/${local}/products/add-product`)}>
          Add Variant Product
        </button>
      ),
      key: "1",
    },
  ];

  return (
    <>
      <GbHeader title="Products & Pricing" />
      <div className="p-[16px]">
              <GbDrawer open={drawerOpen} setOpen={setDrawerOpen}>
            {" "}
            <AddSimpleProuct setDrawerOpen={setDrawerOpen} />{" "}
          </GbDrawer>
        <div className=" py-4 px-2">
    
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <OrderSearch
              setSearchTerm={(value: string) => {
                setSearchTerm(value);
                setPage(1);
                updateListingUrl(1, size);
              }}
              searchTerm={searchTerm}
            />
            {permission?.includes("Add Products") && (
                <button onClick={() => router.push(`/${local}/products/add-product`)} className="bg-[#4F8A6D] text-[#fff] font-bold text-[12px]  px-[20px] py-[5px]">
                  Add Product
                </button>
            )}
            {/* {permission?.includes("Add Products") && (
              <GbDropdown items={items}>
                <button className="bg-[#4F8A6D] text-[#fff] font-bold text-[12px]  px-[20px] py-[5px]">
                  Add Product
                </button>
              </GbDropdown>
            )} */}
          </div>
        </div>
        <div className="gb_border">
          <div className="flex justify-between gap-2 flex-wrap mt-2 p-3">
            <div className="flex gap-2">
              <div className="border p-2 h-[35px] w-[35px] flex gap-3 items-center cursor-pointer justify-center">
                <i
                  style={{ fontSize: "24px" }}
                  className="ri-restart-line text-gray-600"
                ></i>
              </div>
              <Popover
                placement="bottom"
                content={
                  <div className=" min-w-[200px]">
                    <Checkbox.Group
                      className="flex flex-col gap-3"
                      value={checkedList}
                      options={options as CheckboxOptionType[]}
                      onChange={(value) => {
                        setCheckedList(value as string[]);
                      }}
                    />
                  </div>
                }
                trigger="click"
                open={open}
                onOpenChange={handleOpenChange}
              >
                <div className="border p-2 h-[35px] flex items-center gap-2 cursor-pointer">
                  <i
                    style={{ fontSize: "24px" }}
                    className="ri-equalizer-line text-gray-600"
                  ></i>{" "}
                  Filter Column
                </div>
              </Popover>
              <StatsContainer />
            </div>
            <Pagination
              current={page}
              pageSize={size}
              total={data?.meta?.total}
              onChange={(page, pageSize) => {
                onPaginationChange(page, pageSize);
              }}
              showSizeChanger={true} // must be true if you want to allow changing page size
              pageSizeOptions={["5", "10", "20", "100", "500"]} // <-- options go here
              onShowSizeChange={(current, pageSize) => {
                onPaginationChange(1, pageSize);
              }}
            />
          </div>
          <div className="max-h-[500px] overflow-scroll custom_scroll">
            <GbTable
              loading={isLoading}
              columns={newColumns}
              dataSource={data?.data}
              pageSize={size}
              // totalPages={data?.meta?.total}
              onPaginationChange={onPaginationChange}
              // showPagination={true}
              // rowSelection={rowSelection}
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default Page;
