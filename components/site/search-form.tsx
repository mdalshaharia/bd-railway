// Hint: plain GET form so it works without client JS. Convert to a client
// component only if you need live validation / station autocomplete.
type SearchFormProps = {
  from?: string;
  to?: string;
  date?: string;
};

export function SearchForm({ from = "", to = "", date = "" }: SearchFormProps = {}) {
  return (
    <form
      action="/search"
      method="get"
      className="grid gap-3 rounded-lg border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 md:grid-cols-4"
    >
      <div className="space-y-1">
        <label htmlFor="from" className="text-sm font-medium">
          From
        </label>
        <input
          id="from"
          name="from"
          placeholder="Dhaka"
          defaultValue={from}
          className="h-10 w-full rounded-md border border-zinc-200 bg-transparent px-3 text-sm dark:border-zinc-800"
        />
      </div>
      <div className="space-y-1">
        <label htmlFor="to" className="text-sm font-medium">
          To
        </label>
        <input
          id="to"
          name="to"
          placeholder="Chattogram"
          defaultValue={to}
          className="h-10 w-full rounded-md border border-zinc-200 bg-transparent px-3 text-sm dark:border-zinc-800"
        />
      </div>
      <div className="space-y-1">
        <label htmlFor="date" className="text-sm font-medium">
          Date
        </label>
        <input
          id="date"
          name="date"
          type="date"
          defaultValue={date}
          className="h-10 w-full rounded-md border border-zinc-200 bg-transparent px-3 text-sm dark:border-zinc-800"
        />
      </div>
      <div className="flex items-end">
        <button
          type="submit"
          className="h-10 w-full rounded-md bg-zinc-900 px-4 text-sm font-medium text-white dark:bg-zinc-50 dark:text-zinc-900"
        >
          Search
        </button>
      </div>
    </form>
  );
}
