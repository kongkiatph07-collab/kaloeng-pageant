import {loadData} from '../../lib/api';
import {Home} from '../../components/home';
export default async function Page(){const {data,mode}=await loadData();return <Home data={data} mode={mode}/>}
