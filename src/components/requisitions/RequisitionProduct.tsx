import InfoItem from '@/components/InfoItem';
import Card from '@/components/utils/wrappers/Card';
import React from 'react';
import {getProductImageUrls} from '@/lib/helper';
import Divider from '@/components/utils/Divider';
import Carousel from '@/components/carousel/Carousel';
import DateDisplay from "@/components/DateDisplay";
import Text from "@/components/Text";

export default function RequisitionProduct({product}) {
    return (
        <Card className="flex flex-col gap-4 rounded-[22px] border border-slate-200/90 bg-white p-4 md:flex-row">
            <div id="carousel" className="w-full rounded-[18px] border border-slate-200 bg-slate-50 p-2 shadow-sm md:w-[280px] md:shrink-0">
                <Carousel images={getProductImageUrls(product.image_urls)}
                          style={{height: 260, width: 260}}
                          wrapperClassName="mb-0 w-full max-w-full"/>
            </div>
            <div className="w-full rounded-[18px] bg-slate-50 p-4">
                <div>
                    <Text intent="primary" size="medium" className="font-extrabold">Details</Text>
                    <Divider/>
                    <div className="grid gap-3 md:grid-cols-3">
                        <InfoItem label="Name" value={product.name}/>
                        <InfoItem label="Size" value={product.size}/>
                        <InfoItem label="Expiration Date" value={<DateDisplay date={product.expired_date}/>}/>
                    </div>

                </div>
                <div className="mt-4">
                    <Text intent="primary" size="medium" className="font-extrabold">Pack Units</Text>
                    <div className="grid gap-3 md:grid-cols-2">
                        {renderCard('Box Quantity', product.box_units)}
                        {renderCard('Group Quantity', product.dozen_units)}
                    </div>
                </div>
            </div>
        </Card>
    )
}

const renderCard = (label, value) => {
    return (
        <Card className="flex min-w-0 items-start justify-between gap-2 rounded-[16px] border border-slate-200 bg-white p-3 shadow-none">
            <InfoItem label={label} value={value ? `${value} pcs` : 'Not set'}/>
        </Card>
    );
}
