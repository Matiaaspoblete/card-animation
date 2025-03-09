"use client";

import React from "react";
import { useState } from "react";
import { CreditCard, User } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function VisaCard() {
  const [cardDetails, setCardDetails] = useState({
    cardNumber: "4242 4242 4242 4242",
    cardHolder: "JOHN DOE",
    expiryMonth: "03",
    expiryYear: "28",
    cvv: "123",
  });
  const [rotate, setRotate] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = (y - centerY) / 10;
    const rotateY = (centerX - x) / 10;

    setRotate({ x: rotateX, y: rotateY });
  };
  const [isFlipped, setIsFlipped] = useState(false);
  const formatCardNumber = (value) => {
    const v = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "");
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || "";
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length) {
      return parts.join(" ");
    } else {
      return value;
    }
  };

  // Generate month options
  const months = Array.from({ length: 12 }, (_, i) => {
    const month = (i + 1).toString().padStart(2, "0");
    return { value: month, label: month };
  });

  // Generate year options (current year + 10 years)
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 10 }, (_, i) => {
    const year = (currentYear + i).toString().slice(-2);
    return { value: year, label: year };
  });

  const handleCardNumberChange = (e) => {
    const formattedValue = formatCardNumber(e.target.value);
    setCardDetails({ ...cardDetails, cardNumber: formattedValue });
  };

  const handleCardHolderChange = (e) => {
    setCardDetails({
      ...cardDetails,
      cardHolder: e.target.value.toUpperCase(),
    });
  };

  const handleExpiryMonthChange = (value) => {
    setCardDetails({ ...cardDetails, expiryMonth: value });
  };

  const handleExpiryYearChange = (value) => {
    setCardDetails({ ...cardDetails, expiryYear: value });
  };

  const handleCvvChange = (e) => {
    const cvv = e.target.value.replace(/\D/g, "").slice(0, 3);
    setCardDetails({ ...cardDetails, cvv });

    // Show back of card when focusing on CVV
    if (e.type === "focus") {
      setIsFlipped(true);
    } else if (e.type === "blur") {
      setIsFlipped(false);
    }
  };

  const handleCvvFocus = () => {
    setIsFlipped(true);
  };

  const handleCvvBlur = () => {
    setIsFlipped(false);
  };

  const handleMouseLeave = () => {
    setRotate({ x: 0, y: 0 });
  };

  return (
    <div className="items-center justify-items-center h-screen p-8 bg-black">
      <main className="bg-neutral-950 w-[80%] h-full p-4 rounded-lg shadow-lg flex flex-col items-center">
        <div
          className="bg-black w-[40%] h-[40%] rounded-2xl transition-all duration-500 "
          style={{
            transformStyle: "preserve-3d",
            transform: `perspective(1000px) rotateX(${rotate.x}deg) rotateY(${
              isFlipped ? rotate.y + 180 : rotate.y
            }deg)`,
            backgroundImage:
              "linear-gradient(135deg, #666666 0%, #333333 30%, #1a1a1a 60%, #000000 100%)",
          }}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          {/* Front of card */}
          <div
            className="flex flex-col justify-center h-full py-12 px-8 backface-hidden"
            style={{
              backfaceVisibility: "hidden",
            }}
          >
            <h1 className="text-white text-4xl font-bold text-center">
              {cardDetails.cardNumber}
            </h1>
            <div className="flex flex-col text-left pl-26 mt-4 text-white">
              <h2>Month and Year</h2>
              <h2>
                {cardDetails.expiryMonth}/{cardDetails.expiryYear}
              </h2>
            </div>
            <div className="flex flex-col text-left pl-26 mt-4 text-white">
              <h2>{cardDetails.cardHolder}</h2>
            </div>
            {/* Visa logo */}
            <div className="absolute bottom-8 right-8">
              <svg
                width="60"
                height="20"
                viewBox="0 0 60 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M23.5 19.5H18.9L21.8 0.5H26.4L23.5 19.5Z"
                  fill="white"
                />
                <path
                  d="M42.3 1C41.3 0.6 39.7 0.2 37.8 0.2C33.2 0.2 30 2.6 30 6C29.9 8.5 32.3 9.9 34 10.8C35.8 11.7 36.4 12.3 36.4 13.1C36.4 14.3 34.9 14.9 33.5 14.9C31.5 14.9 30.4 14.6 28.8 13.9L28.1 13.6L27.4 17.6C28.6 18.1 30.8 18.6 33.1 18.6C38 18.6 41.1 16.2 41.1 12.5C41.1 10.5 39.9 9 37.2 7.7C35.6 6.9 34.6 6.3 34.6 5.4C34.6 4.6 35.5 3.8 37.4 3.8C39 3.7 40.2 4.1 41.1 4.5L41.6 4.7L42.3 1Z"
                  fill="white"
                />
                <path
                  d="M48.5 13.1C48.9 12 50.3 8.1 50.3 8.1C50.3 8.1 50.6 7.2 50.8 6.6L51.1 8C51.1 8 51.9 12.1 52.1 13.1H48.5ZM55.7 0.5H52.1C50.9 0.5 50 0.8 49.5 2L42.3 19.5H47.3C47.3 19.5 48.1 17.4 48.3 16.9H54.4C54.6 17.6 55 19.5 55 19.5H59.5L55.7 0.5Z"
                  fill="white"
                />
                <path
                  d="M16.4 0.5L11.8 13.4L11.3 11C10.4 8.2 7.8 5.2 4.9 3.6L9.1 19.5H14.2L21.5 0.5H16.4Z"
                  fill="white"
                />
                <path
                  d="M7.6 0.5H0.1L0 0.8C5.9 2.2 9.8 6.2 11.3 11L9.7 2C9.4 0.8 8.6 0.5 7.6 0.5Z"
                  fill="white"
                />
              </svg>
            </div>
          </div>

          {/* Back of card */}
          <div
            className="w-full h-full rounded-xl flex flex-col p-6"
            style={{
              backgroundImage:
                "linear-gradient(135deg, #666666 0%, #333333 30%, #1a1a1a 60%, #000000 100%)",
              backfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
              position: "absolute",
              top: 0,
              left: 0,
            }}
          >
            {/* Black strip */}
            <div className="w-full h-12 bg-black my-6"></div>

            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-end">
                <div className="bg-white w-3/4 h-10 flex items-center">
                  <div className="ml-auto mr-4 bg-white text-black font-mono">
                    {cardDetails.cvv}
                  </div>
                </div>
              </div>

              <div className="mt-auto text-white text-xs opacity-70 space-y-1">
                <p>This card is property of Visa. Authorized use only.</p>
                <p>If found, please return to nearest bank.</p>
              </div>
            </div>
          </div>
        </div>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="cardNumber">Card Number</Label>
            <div className="relative">
              <CreditCard className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
              <Input
                id="cardNumber"
                placeholder="1234 5678 9012 3456"
                className="pl-10 text-white"
                value={cardDetails.cardNumber}
                onChange={handleCardNumberChange}
                maxLength={19}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="cardHolder">Card Holder</Label>
            <div className="relative">
              <User className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
              <Input
                id="cardHolder"
                placeholder="JOHN DOE"
                className="pl-10 text-white"
                value={cardDetails.cardHolder}
                onChange={handleCardHolderChange}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 text-white">
            <div className="space-y-2 col-span-1">
              <Label htmlFor="expiryMonth">Month</Label>
              <Select
                value={cardDetails.expiryMonth}
                onValueChange={handleExpiryMonthChange}
              >
                <SelectTrigger id="expiryMonth">
                  <SelectValue placeholder="MM" />
                </SelectTrigger>
                <SelectContent>
                  {months.map((month) => (
                    <SelectItem key={month.value} value={month.value}>
                      {month.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2 col-span-1 text-white">
              <Label htmlFor="expiryYear">Year</Label>
              <Select
                value={cardDetails.expiryYear}
                onValueChange={handleExpiryYearChange}
              >
                <SelectTrigger id="expiryYear">
                  <SelectValue placeholder="YY" />
                </SelectTrigger>
                <SelectContent>
                  {years.map((year) => (
                    <SelectItem key={year.value} value={year.value}>
                      {year.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2 col-span-1">
              <Label htmlFor="cvv">CVV</Label>
              <Input
                id="cvv"
                placeholder="123"
                maxLength={3}
                className="text-white"
                value={cardDetails.cvv}
                onChange={handleCvvChange}
                onFocus={handleCvvFocus}
                onBlur={handleCvvBlur}
              />
            </div>
          </div>
        </div>
        <div
          className="absolute w-full h-full rounded-xl overflow-hidden shadow-2xl backface-hidden"
          style={{
            backgroundImage:
              "linear-gradient(135deg, #666666 0%, #333333 30%, #1a1a1a 60%, #000000 100%)",
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
          }}
        >
          {/* Black strip */}
          <div className="absolute top-10 w-full h-12 bg-black" />

          {/* CVV */}
          <div className="absolute top-32 right-8 w-16 h-8 bg-white flex items-center justify-center">
            <span className="text-black font-mono text-sm">
              {cardDetails.cvv}
            </span>
          </div>

          {/* Security text */}
          <div className="absolute bottom-8 left-8 right-8 text-white text-xs opacity-70">
            <p>This card is property of Visa. Authorized use only.</p>
            <p>If found, please return to nearest bank.</p>
          </div>
        </div>
      </main>
    </div>
  );
}
