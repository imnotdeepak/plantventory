import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, Sprout } from "lucide-react";
import React from "react";
import Link from "next/link";

interface HeroProps {
  signedIn: boolean;
  signInUrl: string;
}

const Hero05 = ({ signedIn, signInUrl }: HeroProps) => {
  return (
    <div className="min-h-screen flex items-center justify-center overflow-hidden">
      <div className="max-w-screen-xl w-full mx-auto grid lg:grid-cols-2 gap-12 px-6 py-1 lg:py-0">
        <div className="my-auto">
          <Badge className="bg-gradient-to-br via-70% from-primary via-muted/30 to-primary rounded-full py-1 border-none">
            New and Improved!
          </Badge>
          <h1 className="mt-6 max-w-[17ch] text-4xl md:text-5xl lg:text-[2.75rem] xl:text-5xl font-bold !leading-[1.2] tracking-tight">
            A place to store your plants!
          </h1>
          <p className="mt-6 max-w-[60ch] text-lg">
            Where you can store your plants and keep track of their growth!
            Update pictures, watering amounts, and so much more!
          </p>
          <div className="mt-12 flex items-center gap-4">
            <Button size="lg" className="rounded-full text-base" asChild>
              <Link href={signedIn ? "/plants" : signInUrl}>
                Get Started <ArrowUpRight className="!h-5 !w-5" />
              </Link>
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="rounded-full text-base shadow-none"
              asChild
            >
              <Link href="/plants">
                <Sprout className="!h-5 !w-5" /> See Your Plants
              </Link>
            </Button>
          </div>
        </div>
        <div className="flex items-center justify-center">
          <img
            src="/main/plants.jpg"
            alt="Plants"
            className="rounded-xl lg:rounded-none max-w-full h-auto"
          />
        </div>
      </div>
    </div>
  );
};

export default Hero05;
