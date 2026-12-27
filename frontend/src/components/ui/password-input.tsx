"use client";

import * as React from "react";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import { Input } from "@/components/ui/input";

function PasswordInput(props: React.ComponentProps<"input">) {
  const [visivel, setVisivel] = React.useState(false);

  return (
    <div className="relative">
      <Input
        {...props}
        type={visivel ? "text" : "password"}
        className="pr-13"
      />
      <button
        type="button"
        onClick={() => setVisivel(!visivel)}
        className="absolute inset-y-0 right-0 grid w-12 place-items-center text-tinta-2 hover:text-tinta"
      >
        {visivel ? (
          <EyeOffIcon className="size-5" />
        ) : (
          <EyeIcon className="size-5" />
        )}
        <span className="sr-only">
          {visivel ? "Esconder senha" : "Mostrar senha"}
        </span>
      </button>
    </div>
  );
}

export { PasswordInput };
