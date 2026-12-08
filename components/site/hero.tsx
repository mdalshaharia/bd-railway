'use client';

import moment from 'moment/moment';
import { useRouter } from 'next/navigation';

export const Hero = () => {
  const router = useRouter();

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const form = new FormData(event.currentTarget);
    const From = String(form.get('from'));
    const To = String(form.get('to'));
    const Date = moment(String(form.get('date'))).format('D MMMM, YYYY');
    const Train = String(form.get('trainClass'));

    const info = { From, To, Date, Train };
    localStorage.setItem('trainCart', JSON.stringify(info));

    const params = new URLSearchParams({ from: From, to: To });
    const rawDate = String(form.get('date'));
    if (rawDate) params.set('date', rawDate);
    router.push(`/search?${params.toString()}`);
  };

  return (
    <section className="mt-10">
      <div className="hero w-full">
        <div className="hero-content flex-col justify-between lg:flex-row-reverse">
          <div className="relative">
            <img
              src="/images/train/train.jpg"
              alt="Railway Home Page Bkash Nagad VISA Mastercard DBBL"
              className="w-full max-w-full rounded-lg shadow-2xl"
            />
            <span className="absolute bottom-0 right-1 text-white">
              <p className="text-end text-sky-500">
                Easy <span className="text-white">purchase</span> of{' '}
                <span className="text-white">tickets</span> using <br />
                online payment method
              </p>
              <span className="flex items-center gap-5">
                <img className="h-12" src="/images/logo/bkash.png" alt="bKash" />
                <img className="h-10" src="/images/logo/nogod.png" alt="Nagad" />
                <img className="h-16" src="/images/logo/rocket.png" alt="Rocket" />
                <img className="h-7" src="/images/logo/visa.png" alt="VISA" />
                <img className="h-14" src="/images/logo/dbbl.png" alt="DBBL" />
              </span>
            </span>
          </div>

          <form
            onSubmit={handleSearch}
            className="card w-full max-w-xl flex-shrink-0"
          >
            <div className="card-body grid grid-cols-1 lg:grid-cols-2">
              <div className="form-control">
                <label className="label">
                  <span className="label-text">From</span>
                </label>
                <input
                  type="text"
                  placeholder="From Station"
                  name="from"
                  className="input input-bordered"
                  required
                />
              </div>

              <div className="form-control">
                <label className="label">
                  <span className="label-text">To</span>
                </label>
                <input
                  type="text"
                  placeholder="To Station"
                  name="to"
                  className="input input-bordered"
                  required
                />
              </div>

              <div className="form-control">
                <label className="label">
                  <span className="label-text">Date of Journey</span>
                </label>
                <input
                  type="date"
                  placeholder="Pick a Date"
                  name="date"
                  className="input input-bordered"
                  required
                />
              </div>

              <div className="form-control">
                <label className="label">
                  <span className="label-text">Choose a Class</span>
                </label>
                <select
                  name="trainClass"
                  className="select select-bordered h-12 shrink px-4 text-base leading-6"
                  defaultValue=""
                  required
                >
                  <option value="" disabled>
                    Select a Class
                  </option>
                  <option value="AC_B">AC_B</option>
                  <option value="AC_S">AC_S</option>
                  <option value="SNIGDHA">SNIGDHA</option>
                  <option value="F_BERTH">F_BERTH</option>
                  <option value="F_SEAT">F_SEAT</option>
                  <option value="F_CHAIR">F_CHAIR</option>
                  <option value="S_CHAIR">S_CHAIR</option>
                  <option value="SHOVAN">SHOVAN</option>
                  <option value="SHULOV">SHULOV</option>
                  <option value="AC_CHAIR">AC_CHAIR</option>
                </select>
              </div>
            </div>

            <input
              className="btn bg-[#064840] text-white hover:text-gray-700"
              type="submit"
              value="Search Train"
            />
          </form>
        </div>
      </div>
    </section>
  );
};
