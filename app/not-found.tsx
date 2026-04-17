import Link from "next/link";

import { Button, Card } from "@/components/ui/primitives";

export default function NotFound() {
  return (
    <div className="page-shell py-24">
      <Card className="mx-auto max-w-3xl overflow-hidden p-10 text-center">
        <div className="mx-auto mb-6 grid h-24 w-24 place-items-center rounded-full bg-secondary text-4xl">
          ✨
        </div>
        <p className="subtle-kicker">404</p>
        <h1 className="section-heading mt-2">This little shoe ran off the shelf.</h1>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-ink/70">
          The page you were looking for is not here right now, but the rest of the store is full of bright new steps.
        </p>
        <div className="mt-8">
          <Link href="/shop">
            <Button>Go Shopping</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
