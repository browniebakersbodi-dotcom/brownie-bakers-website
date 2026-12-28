<?php
declare(strict_types=1);
require_once dirname(__DIR__) . '/services/security.php';
date_default_timezone_set('Asia/Kolkata');
bb_require_post();
if (session_status() !== PHP_SESSION_ACTIVE) {
    ini_set('session.use_strict_mode', '1');
    session_set_cookie_params(['lifetime'=>2592000,'path'=>'/','secure'=>bb_is_https(),'httponly'=>true,'samesite'=>'Lax']);
    ini_set('session.gc_maxlifetime','2592000'); session_start();
}
function sd_now(): string { return date('c'); }
function sd_file(string $n): string { return bb_private_dir() . '/' . $n; }
function sd_load(string $n, $def) { $p=sd_file($n); if(!is_file($p)) return $def; $d=json_decode((string)file_get_contents($p),true); return is_array($d)?$d:$def; }
function sd_save(string $n,$data): void { $enc=json_encode($data,JSON_UNESCAPED_SLASHES|JSON_UNESCAPED_UNICODE); if($enc===false) return; $p=sd_file($n); $fp=@fopen($p,'c+'); if(!$fp) return; flock($fp,LOCK_EX); ftruncate($fp,0); rewind($fp); fwrite($fp,$enc); fflush($fp); flock($fp,LOCK_UN); fclose($fp); @chmod($p,0640); }
function sd_branch($v): string { $s=strtolower(trim((string)$v)); if(strpos($s,'cumbum')!==false||$s==='cbm')return'CBM'; if(strpos($s,'chinnamanur')!==false||$s==='cmr')return'CMR'; if(strpos($s,'bodi')!==false||strpos($s,'bodinayakanur')!==false)return'BODI'; return strtoupper(substr(preg_replace('/[^a-z]/i','',$s),0,4))?:'BODI'; }

function sd_perms_all(): array { return ['dashboard','website_orders','pending_orders','receive_order','change_status','view_name','view_number','view_total','kot_view','kot_print','kot_queue','order_history','reports','printer_settings','test_print','staff_management']; }
function sd_perms_default(string $role): array { if($role==='admin') return sd_perms_all(); return ['dashboard','website_orders','pending_orders','receive_order','change_status','view_name','kot_view','kot_print','kot_queue','order_history']; }
function sd_user_public(array $a): array { $role=$a['role']??'staff'; $branches=$a['branches']??null; if(!is_array($branches)||!$branches){ $b=$a['branch']??'BODI'; $branches=($b==='ALL')?['BODI','CBM','CMR']:[$b]; } $branches=array_values(array_intersect(['BODI','CBM','CMR'],$branches)); if($role==='admin') $branches=['BODI','CBM','CMR']; $perms=$a['permissions']??null; if(!is_array($perms)) $perms=sd_perms_default($role); $perms=array_values(array_intersect(sd_perms_all(),$perms)); if($role==='admin') $perms=sd_perms_all(); return ['id'=>$a['id'],'name'=>$a['name'],'branch'=>($role==='admin'?'ALL':($branches[0]??'BODI')),'branches'=>$branches,'role'=>$role,'permissions'=>$perms]; }
function sd_refresh_user() { $u=$_SESSION['sd_user']??null; if(!$u) return null; if(in_array($u['id']??'',['owner','staff'],true)){ $u['permissions']=sd_perms_all(); $u['branches']=['BODI','CBM','CMR']; $_SESSION['sd_user']=$u; return $u; } foreach(sd_load('staff_accounts.json',[]) as $a){ if(strtolower((string)($a['id']??''))===strtolower((string)$u['id'])){ if(empty($a['active'])){ $_SESSION=[]; return null; } $nu=sd_user_public($a); $_SESSION['sd_user']=$nu; return $nu; } } $_SESSION=[]; return null; }
function sd_can(array $u,string $perm): bool { return ($u['role']??'')==='admin' || in_array($perm,$u['permissions']??[],true); }
function sd_require_perm(array $u,string $perm): void { if(!sd_can($u,$perm)) bb_json_response(['ok'=>false,'error'=>'Permission denied: '.$perm.' is disabled for your account. Ask the Owner to enable it.'],403); }
function sd_mask(array $u,array $o): array { if(!sd_can($u,'view_name')) $o['party']='Customer (hidden)'; if(!sd_can($u,'view_number')) $o['phone']=''; if(!sd_can($u,'view_total')){ $o['total']=null; $o['payment_status']=''; foreach($o['items'] as &$i){ $i['price']=null; } unset($i); } return $o; }
function sd_user() { return $_SESSION['sd_user'] ?? null; }
function sd_require() { $u=sd_refresh_user(); if(!$u) bb_json_response(['ok'=>false,'error'=>'Please log in.'],401); return $u; }
function sd_admin() { $u=sd_require(); if(($u['role']??'')!=='admin' && !sd_can($u,'staff_management')) bb_json_response(['ok'=>false,'error'=>'Permission denied: staff_management is disabled for your account.'],403); return $u; }
function sd_pick(array $o,array $keys,$def='') { foreach($keys as $k){ if(isset($o[$k])&&$o[$k]!==''&&$o[$k]!==null) return $o[$k]; } foreach($o as $v){ if(is_array($v)&&!isset($v[0])){ $r=sd_pick($v,$keys,null); if($r!==null&&$r!=='') return $r; } } return $def; }

function sd_items($o){$out=sd_items_orig($o);if($out)return $out;$texts=[];foreach(['summary','items_text','order_summary'] as $k){if(isset($o[$k])&&is_string($o[$k]))$texts[]=$o[$k];}if(isset($o['fields'])){$f=$o['fields'];if(is_string($f))$texts[]=$f;elseif(is_array($f)){foreach($f as $k=>$v){if(is_string($v))$texts[]=$v;if(is_array($v)&&isset($v['value'])&&is_string($v['value']))$texts[]=$v['value'];}}}foreach($texts as $text){foreach(preg_split('/[\r\n;]+/',$text) as $line){$line=trim($line);if(preg_match('/^(\d+)\s*x\s*(.+)$/i',$line,$m)){$name=trim($m[2]);$price=0;if(preg_match('/^(.*?)\s*[-:]\s*(?:Rs\.?)?\s*([0-9]+)$/',$name,$p)){$name=trim($p[1]);$price=(float)$p[2];}$out[]=['name'=>$name,'qty'=>(int)$m[1],'price'=>$price,'weight'=>'','flavour'=>''];}}if($out)break;}if(!$out){foreach($texts as $text){foreach(preg_split('/[\r\n;]+/',$text) as $line){$line=trim($line);if(preg_match('/^(.+?)\s*[-:]\s*(?:Rs\.?)?\s*([0-9]+)$/',$line,$m)&&!preg_match('/total|branch|name|mobile|phone|address|payment|delivery/i',$m[1]))$out[]=['name'=>trim($m[1]),'qty'=>1,'price'=>(float)$m[2],'weight'=>'','flavour'=>''];}if($out)break;}}return $out;}
function sd_items_orig(array $o): array { $raw=sd_pick($o,['items','cart','products','order_items'],[]); if(is_string($raw)){ $d=json_decode($raw,true); $raw=is_array($d)?$d:[['name'=>$raw,'qty'=>1]]; } if(!is_array($raw)) return []; $out=[]; foreach($raw as $it){ if(is_string($it)){$out[]=['name'=>$it,'qty'=>1];continue;} if(!is_array($it))continue; $out[]=['name'=>(string)sd_pick($it,['name','item','title','product','cake'],'Item'),'qty'=>max(1,(int)sd_pick($it,['qty','quantity','count'],1)),'weight'=>(string)sd_pick($it,['weight','size','variant'],''),'flavour'=>(string)sd_pick($it,['flavour','flavor','taste'],''),'price'=>sd_pick($it,['price','amount','total'],null),'message'=>(string)sd_pick($it,['message','cake_message','msg'],'')]; } return $out; }

function sd_flat_fields(array $o): array { $out=[]; $walk=function($v)use(&$walk,&$out){ if(!is_array($v)) return; if(isset($v['label'])&&array_key_exists('value',$v)){ $out[strtolower(trim((string)$v['label']))]=$v['value']; return; } foreach($v as $k=>$val){ if(is_array($val)) $walk($val); elseif(is_scalar($val)) $out[strtolower(trim((string)$k))]=$val; } }; foreach(['fields','customer','details','checkout','form'] as $k){ if(isset($o[$k])&&is_array($o[$k])) $walk($o[$k]); } return $out; }
function sd_text_pick(string $text,array $labels): string { foreach($labels as $label){ if(preg_match('/(?:^|\n|\r|\|)\s*'.preg_quote($label,'/').'\s*[:\-]\s*([^\n\r|]+)/i',$text,$m)) return trim($m[1]); } return ''; }
function sd_any(array $o,array $flat,string $text,array $keys,array $labels) { $v=sd_pick($o,$keys,''); if($v!==''&&$v!==null) return $v; foreach($keys as $k){ $lk=strtolower($k); if(isset($flat[$lk])&&$flat[$lk]!=='') return $flat[$lk]; } foreach($labels as $label){ $lk=strtolower($label); if(isset($flat[$lk])&&$flat[$lk]!=='') return $flat[$lk]; } $t=sd_text_pick($text,$labels); return $t; }
function sd_norm(array $o,array $state): array {
 $id=(string)sd_pick($o,['order_id','id','orderId','bill_id','invoice_id'],''); if($id==='') $id='BB-'.substr(md5(json_encode($o)),0,8);
 $st=$state['orders'][$id]??[]; $flat=sd_flat_fields($o); $text=(isset($o['summary'])&&is_string($o['summary']))?$o['summary']:(string)sd_pick($o,['details_text','order_summary','text'],'');
 $branch=sd_branch(sd_any($o,$flat,$text,['branch','branch_name','store','outlet','location'],['Branch','Store','Outlet'])?:'Bodi');
 $created=(string)sd_any($o,$flat,$text,['received_at','created_at','created','date_time','datetime','order_date','timestamp','placed_at'],['Received','Received At','Order Date','Date & Time']);
 $schedDate=(string)sd_any($o,$flat,$text,['delivery_date','scheduled_date','pickup_date','date_needed','delivery_day'],['Delivery Date','Pickup Date','Scheduled Date','Date Needed','Delivery']); $schedTime=(string)sd_any($o,$flat,$text,['delivery_time','scheduled_time','pickup_time','time_slot'],['Delivery Time','Pickup Time','Scheduled Time','Time Slot','Time']); $sched=trim($schedDate.' '.$schedTime); if($sched==='') $sched=(string)sd_any($o,$flat,$text,['delivery','scheduled','delivery_datetime','pickup_datetime'],['Delivery / Pickup','Delivery','Pickup']);
 $pay=(string)sd_pick($o,['payment_status','pay_status','payment','payment_method','method'],'');
 $status=$st['status']??'New';
 $jobs=array_values(array_filter($state['queue']??[],function($j)use($id){return ($j['order_id']??'')===$id;}));
 $kot='Not queued'; if($jobs){ $last=end($jobs); $kot=ucfirst($last['status']??'queued'); if(!empty($last['duplicate'])) $kot.=' (duplicate)'; }
 return ['id'=>$id,'party'=>(string)(sd_any($o,$flat,$text,['party_name','customer_name','customerName','partyName','name','party','buyer_name','full_name'],['Party Name','Customer Name','Customer','Name','Party'])?:'Guest'),'phone'=>(string)sd_any($o,$flat,$text,['phone','mobile','contact','customer_phone','customer_mobile','whatsapp','mobile_number','phone_number'],['Mobile Number','Phone Number','Mobile','Phone','Contact','WhatsApp']),'branch'=>$branch,'created_at'=>$created,'scheduled'=>trim($sched),'items'=>sd_items($o),'cake_message'=>(string)sd_any($o,$flat,$text,['cake_message','message_on_cake','message','msg'],['Cake Message','Message on Cake','Message']),'instructions'=>(string)sd_any($o,$flat,$text,['special_instructions','instructions','note','notes','remark'],['Special Instructions','Instructions','Note','Notes']),'total'=>sd_pick($o,['total','grand_total','amount','bill_amount','payable'],0),'payment_status'=>$pay,'status'=>$status,'kot_status'=>$kot,'received_by'=>$st['received_by']??'','received_at'=>$st['received_at']??'','history'=>$st['history']??[],'table'=>(string)sd_any($o,$flat,$text,['table','table_no','table_number'],['Table','Table No','Table Number']),'raw_status'=>(string)sd_pick($o,['status','order_status'],'')];
}
function sd_state(): array { $s=sd_load('staff_dashboard_state.json',['orders'=>[],'queue'=>[],'settings'=>[],'init_at'=>sd_now(),'kot_seq'=>0]); if(empty($s['init_at'])){$s['init_at']=sd_now();} return $s; }
function sd_queue_job(array &$state,array $order,bool $dup,string $by): array { $state['kot_seq']=(int)($state['kot_seq']??0)+1; $job=['job_id'=>'KOT-'.date('Ymd').'-'.$state['kot_seq'],'order_id'=>$order['id'],'branch'=>$order['branch'],'duplicate'=>$dup,'status'=>'queued','created_at'=>sd_now(),'created_by'=>$by,'ack_at'=>'','error'=>'','order'=>$order]; $state['queue'][]=$job; if(count($state['queue'])>500) $state['queue']=array_slice($state['queue'],-500); return $job; }
function sd_visible(array $u,array $order): bool { return ($u['role']??'')==='admin' || in_array($order['branch'],$u['branches']??[($u['branch']??'BODI')],true); }
$body=bb_read_json_body(65536); $action=(string)($body['action']??'');
if($action==='agent_poll'||$action==='agent_ack'){
 if(bb_is_rate_limited('agent_auth_fail',20,900,false)) bb_json_response(['ok'=>false,'error'=>'Too many failed agent auth attempts. Try again later.'],429);
 $state=sd_state(); $branch=sd_branch($body['branch']??''); $token=(string)($body['token']??''); $hash=$state['settings'][$branch]['agent_token_hash']??'';
 if($hash===''||$token===''||!password_verify($token,$hash)){ bb_record_failure('agent_auth_fail',900); usleep(350000); bb_json_response(['ok'=>false,'error'=>'Print agent not authorised for this branch.'],403); }
 bb_clear_failures('agent_auth_fail');
 $state['settings'][$branch]['agent_last_seen']=sd_now(); $state['settings'][$branch]['printer_name']=bb_clean_str((string)($body['printer']??''),80);
 if($action==='agent_poll'){ $jobs=[]; foreach($state['queue'] as $j){ if($j['branch']===$branch&&($j['status']==='queued'||($j['status']==='failed'&&(!empty($j['ack_at'])&&time()-strtotime($j['ack_at'])>60)))) $jobs[]=$j; } sd_save('staff_dashboard_state.json',$state); bb_json_response(['ok'=>true,'jobs'=>array_slice($jobs,0,10),'server_time'=>sd_now()]); }
 $jobFound=false;
 foreach($state['queue'] as &$j){ if(($j['branch']??'')===$branch&&($j['job_id']??'')===($body['job_id']??'')){ $jobFound=true; $j['status']=(($body['result']??'')==='printed')?'printed':'failed'; $j['ack_at']=sd_now(); $j['error']=bb_clean_str((string)($body['error']??''),200); if($j['status']==='printed'&&isset($state['orders'][$j['order_id']])&&in_array($state['orders'][$j['order_id']]['status']??'',['New','KOT Queued'],true)) $state['orders'][$j['order_id']]['status']='KOT Printed'; } } unset($j);
 sd_save('staff_dashboard_state.json',$state);
 if(!$jobFound) bb_json_response(['ok'=>false,'error'=>'Job not found for this branch.'],404);
 bb_json_response(['ok'=>true]);
}

if($action==='customer_status'){
 if(bb_is_rate_limited('cust_status',30,600,true)) bb_json_response(['ok'=>false,'error'=>'Too many tries. Please wait a few minutes.'],429);
 $phoneDigits=preg_replace('/\D/','',(string)($body['phone']??'')); $phone=strlen($phoneDigits)>=10?substr($phoneDigits,-10):'';
 $oid=trim((string)($body['order_id']??''));
 $oids=is_array($body['order_ids']??null)?array_values(array_filter(array_map(function($v){return is_scalar($v)?trim((string)$v):'';},array_slice($body['order_ids'],0,15)),function($v){return $v!=='';})):[];
 if($oid!=='') $oids[]=$oid;
 if(strlen($phone)<10 && empty($oids)) bb_json_response(['ok'=>false,'error'=>'Enter your mobile number or order ID.'],422);
 $state=sd_state(); $raw=bb_read_jsonl('orders.json'); $out=[];
 $map=['New'=>'New','KOT Queued'=>'New','KOT Printed'=>'Received','Staff Received'=>'Received','Preparing'=>'Preparing','Ready'=>'Ready','Delivered'=>'Delivered'];
 foreach($raw as $o){ if(!is_array($o)) continue; $n=sd_norm($o,$state);
  $opDigits=preg_replace('/\D/','',(string)$n['phone']);
  $op=strlen($opDigits)>=10?substr($opDigits,-10):'';
  $matchPhone=($phone!=='' && $op!=='' && $op===$phone);
  $matchOid=($n['id']!=='' && in_array((string)$n['id'],$oids,true));
  if(!$matchOid && !$matchPhone) continue;
  $out[]=['id'=>$n['id'],'status'=>$map[$n['status']]??$n['status'],'staff_status'=>$n['status'],'items'=>$n['items'],'items_text'=>$n['items_text']??'','total'=>$n['total'],'branch'=>$n['branch'],'table'=>$n['table']??'','created_at'=>$n['created_at'],'scheduled'=>$n['scheduled']];
 }
 usort($out,function($a,$b){return strcmp((string)$b['created_at'],(string)$a['created_at']);});
 bb_json_response(['ok'=>true,'orders'=>array_slice($out,0,10)]);
}
if($action==='login'){
 if(bb_is_rate_limited('sd_login_fail',10,900,false)) bb_json_response(['ok'=>false,'error'=>'Too many failed attempts. Try again in 15 minutes.'],429);
 $id=strtolower(trim((string)($body['id']??''))); $pin=(string)($body['pin']??''); $accounts=sd_load('staff_accounts.json',[]); $user=null;
 foreach($accounts as $a){ if(strtolower((string)($a['id']??''))===$id && !empty($a['active']) && password_verify($pin,(string)($a['pin_hash']??''))){ $user=sd_user_public($a); break; } }
 if(!$user && $id==='owner' && bb_verify_pin($pin,'owner_pin_hash','owner_pin')) $user=sd_user_public(['id'=>'owner','name'=>'Owner','branch'=>'ALL','role'=>'admin']);
 if(!$user && $id==='staff' && count($accounts)===0 && bb_verify_pin($pin,'staff_pin_hash','staff_pin')) $user=sd_user_public(['id'=>'staff','name'=>'Staff (legacy PIN)','branch'=>'ALL','role'=>'admin'])+['legacy'=>true];
 if(!$user){ bb_record_failure('sd_login_fail',900); usleep(350000); bb_json_response(['ok'=>false,'error'=>'Invalid staff ID or PIN.'],403); }
 bb_clear_failures('sd_login_fail'); session_regenerate_id(true); $_SESSION['sd_user']=$user;
 bb_json_response(['ok'=>true,'user'=>$user]);
}
if($action==='logout'){ $_SESSION=[]; if(ini_get('session.use_cookies')){ $p=session_get_cookie_params(); setcookie(session_name(),'',time()-42000,$p['path'],$p['domain']??'',bb_is_https(),true); } session_destroy(); bb_json_response(['ok'=>true]); }
if($action==='me'){ $u=sd_refresh_user(); bb_json_response(['ok'=>true,'user'=>$u]); }
$u=sd_require();
$state=sd_state();
if($action==='orders'){ if(!sd_can($u,'dashboard')&&!sd_can($u,'website_orders')&&!sd_can($u,'pending_orders')&&!sd_can($u,'order_history')&&!sd_can($u,'reports')) sd_require_perm($u,'website_orders');
 $raw=bb_read_jsonl('orders.json'); $orders=[]; $changed=false;
 foreach($raw as $o){ if(!is_array($o)) continue; $n=sd_norm($o,$state); if(!sd_visible($u,$n)) continue;
   if(!isset($state['orders'][$n['id']])){ $state['orders'][$n['id']]=['status'=>'New','history'=>[['status'=>'New','by'=>'Website','at'=>$n['created_at']?:sd_now()]]]; $changed=true;
     $ct=strtotime($n['created_at']?:''); $it=strtotime($state['init_at']);
     if($ct&&$it&&$ct>=$it){ sd_queue_job($state,$n,false,'Auto'); $state['orders'][$n['id']]['status']='KOT Queued'; $n['status']='KOT Queued'; $n['kot_status']='Queued'; }
   }
   $orders[]=sd_mask($u,$n);
 }
 if($changed) sd_save('staff_dashboard_state.json',$state);
 usort($orders,function($a,$b){ return strcmp((string)$b['created_at'],(string)$a['created_at']); });
 $queue=(sd_can($u,'kot_queue')||sd_can($u,'kot_print')||sd_can($u,'kot_view'))?array_values(array_filter($state['queue']??[],function($j)use($u){ return sd_visible($u,['branch'=>$j['branch']??'BODI']); })):[]; foreach($queue as &$qj){ if(isset($qj['order'])&&is_array($qj['order'])) $qj['order']=sd_mask($u,$qj['order']); } unset($qj);
 $settings=[]; foreach(['BODI','CBM','CMR'] as $b){ $s=$state['settings'][$b]??[]; $seen=$s['agent_last_seen']??''; $settings[$b]=['auto_browser'=>!empty($s['auto_browser']),'show_contact'=>!empty($s['show_contact']),'show_payment'=>!empty($s['show_payment']),'agent_configured'=>!empty($s['agent_token_hash']),'agent_last_seen'=>$seen,'agent_online'=>$seen&&(time()-strtotime($seen)<120),'printer_name'=>$s['printer_name']??'']; }
 bb_json_response(['ok'=>true,'user'=>$u,'orders'=>$orders,'queue'=>array_reverse($queue),'settings'=>$settings,'server_time'=>sd_now()]);
}
if($action==='receive'||$action==='status'||$action==='reprint'||$action==='print_ack'){
 $oid=(string)($body['order_id']??''); $raw=bb_read_jsonl('orders.json'); $found=null;
 foreach($raw as $o){ if(is_array($o)){ $n=sd_norm($o,$state); if($n['id']===$oid){$found=$n;break;} } }
 if(!$found) bb_json_response(['ok'=>false,'error'=>'Order not found.'],404);
 if(!sd_visible($u,$found)) bb_json_response(['ok'=>false,'error'=>'This order belongs to another branch.'],403);
 if(!isset($state['orders'][$oid])) $state['orders'][$oid]=['status'=>'New','history'=>[]];
 $cur=$state['orders'][$oid];
 if($action==='receive'){ sd_require_perm($u,'receive_order');
   if(!empty($cur['received_by'])) bb_json_response(['ok'=>false,'error'=>'Already received by '.$cur['received_by'].'.','received_by'=>$cur['received_by'],'received_at'=>$cur['received_at']??''],409);
   $cur['received_by']=$u['name']; $cur['received_at']=sd_now(); $cur['status']='Staff Received'; $cur['history'][]=['status'=>'Staff Received','by'=>$u['name'],'at'=>sd_now()];
   $hasQ=false; foreach($state['queue'] as $j){ if($j['order_id']===$oid&&$j['status']==='queued') $hasQ=true; }
   if(!$hasQ && ($cur['kot_printed']??'')==='') sd_queue_job($state,$found,false,$u['name']);
 }
 if($action==='status'){ sd_require_perm($u,'change_status');
   $allowed=['New','KOT Queued','KOT Printed','Staff Received','Preparing','Ready','Delivered']; $ns=(string)($body['status']??'');
   if(!in_array($ns,$allowed,true)) bb_json_response(['ok'=>false,'error'=>'Invalid status.'],422);
   $cur['status']=$ns; $cur['history'][]=['status'=>$ns,'by'=>$u['name'],'at'=>sd_now()];
 }
 if($action==='reprint'){ sd_require_perm($u,'kot_print'); $job=sd_queue_job($state,$found,true,$u['name']); $cur['history'][]=['status'=>'DUPLICATE KOT queued','by'=>$u['name'],'at'=>sd_now()]; $state['orders'][$oid]=$cur; sd_save('staff_dashboard_state.json',$state); $job['order']=sd_mask($u,$job['order']); bb_json_response(['ok'=>true,'job'=>$job]); }
 if($action==='print_ack'){ sd_require_perm($u,'kot_print');
   $ackFound=false;
   foreach($state['queue'] as &$j){ if(($j['job_id']??'')===($body['job_id']??'')&&$j['order_id']===$oid){ $ackFound=true; $j['status']=(($body['result']??'')==='printed')?'printed':'failed'; $j['ack_at']=sd_now(); $j['error']=bb_clean_str((string)($body['error']??''),200); if($j['status']==='printed'){ $cur['kot_printed']=sd_now(); $cur['history'][]=['status'=>'KOT Printed','by'=>$u['name'],'at'=>sd_now()]; if(in_array($cur['status']??'',['New','KOT Queued'],true)) $cur['status']='KOT Printed'; } else { $cur['history'][]=['status'=>'KOT Print Failed','by'=>$u['name'],'at'=>sd_now()]; } } } unset($j);
   if(!$ackFound) bb_json_response(['ok'=>false,'error'=>'Print job not found for this order.'],404);
 }
 $state['orders'][$oid]=$cur; sd_save('staff_dashboard_state.json',$state); bb_json_response(['ok'=>true,'order_state'=>$cur]);
}
if($action==='staff_list'){ sd_admin(); $a=sd_load('staff_accounts.json',[]); $out=[]; foreach($a as $x){ if(!is_array($x)) continue; $pub=sd_user_public($x); $out[]=['id'=>$x['id'],'name'=>$x['name'],'branch'=>$pub['branch'],'branches'=>$pub['branches'],'role'=>$x['role'],'permissions'=>$pub['permissions'],'active'=>!empty($x['active'])]; } bb_json_response(['ok'=>true,'staff'=>$out]); }
if($action==='staff_save'){
 sd_admin(); $a=sd_load('staff_accounts.json',[]); $id=strtolower(preg_replace('/[^a-z0-9_.-]/i','',trim((string)($body['id']??'')))); $name=bb_clean_str((string)($body['name']??''),60); $branch=sd_branch($body['branch']??'BODI'); $role=(($body['role']??'')==='admin')?'admin':'staff'; $branches=is_array($body['branches']??null)?array_values(array_intersect(['BODI','CBM','CMR'],$body['branches'])):[$branch]; if(!$branches) $branches=[$branch]; $branch=$branches[0]; $perms=is_array($body['permissions']??null)?array_values(array_intersect(sd_perms_all(),$body['permissions'])):null; if(($u['role']??'')!=='admin'){ if($role==='admin') bb_json_response(['ok'=>false,'error'=>'Only Owner/Admin can create admin accounts.'],403); if($perms!==null) $perms=array_values(array_diff($perms,['staff_management'])); } if($role==='admin'){ $branch='ALL'; $branches=['BODI','CBM','CMR']; $perms=sd_perms_all(); } $pin=(string)($body['pin']??'');
 if($id===''||$name==='') bb_json_response(['ok'=>false,'error'=>'Staff ID and name are required.'],422); if(!preg_match('/^[a-z0-9][a-z0-9_.-]*$/',$id)) bb_json_response(['ok'=>false,'error'=>'Staff ID must use only small letters, numbers, dot, dash or underscore (no spaces). Example: priya.bodi'],422);
 if($id==='owner'||$id==='staff') bb_json_response(['ok'=>false,'error'=>'That staff ID is reserved.'],422);
 $found=false; $mode=(string)($body['mode']??''); foreach($a as $chk){ if(strtolower((string)$chk['id'])===$id && $mode==='create') bb_json_response(['ok'=>false,'error'=>'Staff ID already exists. Use Edit / Permissions for that staff, or choose a different Staff ID.'],409); } foreach($a as &$x){ if(strtolower((string)$x['id'])===$id){ $x['name']=$name;$x['branch']=$branch;$x['branches']=$branches;$x['role']=$role; if($perms!==null) $x['permissions']=$perms;$x['active']=!isset($body['active'])||!empty($body['active']); if($pin!==''){ if(strlen($pin)<4) bb_json_response(['ok'=>false,'error'=>'PIN must be at least 4 characters.'],422); $x['pin_hash']=password_hash($pin,PASSWORD_DEFAULT); } $found=true; } } unset($x);
 if(!$found){ if(strlen($pin)<4) bb_json_response(['ok'=>false,'error'=>'Set a PIN of at least 4 characters for new staff.'],422); $a[]=['id'=>$id,'name'=>$name,'branch'=>$branch,'branches'=>$branches,'role'=>$role,'permissions'=>$perms??sd_perms_default($role),'active'=>true,'pin_hash'=>password_hash($pin,PASSWORD_DEFAULT),'created_at'=>sd_now(),'created_by'=>$u['name']]; }
 sd_save('staff_accounts.json',$a); bb_json_response(['ok'=>true,'staff'=>['id'=>$id,'name'=>$name,'branches'=>$branches,'role'=>$role]]);
}
if($action==='staff_toggle'){ sd_admin(); $a=sd_load('staff_accounts.json',[]); foreach($a as &$x){ if(strtolower((string)$x['id'])===strtolower((string)($body['id']??''))) $x['active']=empty($x['active']); } unset($x); sd_save('staff_accounts.json',$a); bb_json_response(['ok'=>true]); }
if($action==='printer_settings'){ sd_require_perm($u,'printer_settings'); if(!empty($body['agent_token'])&&($u['role']??'')!=='admin') bb_json_response(['ok'=>false,'error'=>'Only Owner/Admin can set the print-agent token.'],403); $b=sd_branch($body['branch']??'BODI'); $s=$state['settings'][$b]??[];
 $s['auto_browser']=!empty($body['auto_browser']); $s['show_contact']=!empty($body['show_contact']); $s['show_payment']=!empty($body['show_payment']);
 if(!empty($body['agent_token'])) $s['agent_token_hash']=password_hash((string)$body['agent_token'],PASSWORD_DEFAULT);
 $state['settings'][$b]=$s; sd_save('staff_dashboard_state.json',$state); bb_json_response(['ok'=>true]);
}
if($action==='test_print'){ sd_require_perm($u,'test_print');
 $b=sd_branch($body['branch']??($u['branch']??'BODI')); if(!sd_visible($u,['branch'=>$b])) bb_json_response(['ok'=>false,'error'=>'Branch access denied.'],403);
 $order=['id'=>'TEST-'.date('His'),'party'=>'TEST KOT','branch'=>$b,'created_at'=>sd_now(),'scheduled'=>date('d M Y h:i A'),'items'=>[['name'=>'Test Item','qty'=>1,'weight'=>'','flavour'=>'']],'cake_message'=>'Test print only','instructions'=>'Do not prepare','total'=>0,'payment_status'=>'','status'=>'Test'];
 $job=sd_queue_job($state,$order,false,$u['name']); sd_save('staff_dashboard_state.json',$state); bb_json_response(['ok'=>true,'job'=>$job]);
}

if($action==='analytics'){
 sd_require_perm($u,'reports');
 $range=(string)($body['range']??'all'); $custom=(string)($body['date']??''); $today=date('Y-m-d'); $yest=date('Y-m-d',strtotime('-1 day'));
 $raw=bb_read_jsonl('orders.json'); $byBranch=[];$byPay=[];$byItem=[];$byDate=[];$byParty=[];$total=0;$count=0;$itemsSold=0;
 foreach($raw as $o){ if(!is_array($o)) continue; $n=sd_norm($o,$state); if(!sd_visible($u,$n)) continue; $bf=(string)($body['branch']??'ALL'); if($bf!=='ALL'&&$n['branch']!==$bf) continue; $d=substr((string)$n['created_at'],0,10); $ts=strtotime((string)$n['created_at']); if($ts) $d=date('Y-m-d',$ts);
  if($range==='today'&&$d!==$today) continue; if($range==='yesterday'&&$d!==$yest) continue; if($range==='custom'&&$custom!==''&&$d!==$custom) continue; if($range==='week'&&$d<date('Y-m-d',strtotime('monday this week'))) continue; if($range==='month'&&substr($d,0,7)!==date('Y-m')) continue;
  $amt=is_numeric($n['total'])?(float)$n['total']:0; $total+=$amt; $count++;
  $byBranch[$n['branch']]=($byBranch[$n['branch']]??['orders'=>0,'sales'=>0]); $byBranch[$n['branch']]['orders']++; $byBranch[$n['branch']]['sales']+=$amt;
  $pay=$n['payment_status']?:'Not specified'; $byPay[$pay]=($byPay[$pay]??['orders'=>0,'sales'=>0]); $byPay[$pay]['orders']++; $byPay[$pay]['sales']+=$amt;
  $byDate[$d]=($byDate[$d]??['orders'=>0,'sales'=>0]); $byDate[$d]['orders']++; $byDate[$d]['sales']+=$amt;
  $pk=$n['party']?:'Guest'; $byParty[$pk]=($byParty[$pk]??['orders'=>0,'sales'=>0,'phone'=>$n['phone']??'']); $byParty[$pk]['orders']++; $byParty[$pk]['sales']+=$amt; foreach($n['items'] as $it){ $itemsSold+=(int)$it['qty']; $k=$it['name']; $byItem[$k]=($byItem[$k]??['qty'=>0,'sales'=>0]); $byItem[$k]['qty']+=(int)$it['qty']; $byItem[$k]['sales']+=is_numeric($it['price']??null)?(float)$it['price']:0; }
 }
 ksort($byDate); uasort($byItem,function($a,$b){return $b['qty']<=>$a['qty'];}); uasort($byParty,function($a,$b){return $b['sales']<=>$a['sales'];}); if(!sd_can($u,'view_number')){ foreach($byParty as &$bp){$bp['phone']='';} unset($bp); } if(!sd_can($u,'view_name')){ $byParty=['Customer (hidden)'=>['orders'=>$count,'sales'=>$total,'phone'=>'']]; }
 $canTotal=sd_can($u,'view_total');
 if(!$canTotal){
   $total=null;
   foreach($byBranch as &$bb){$bb['sales']=null;} unset($bb);
   foreach($byPay as &$bpay){$bpay['sales']=null;} unset($bpay);
   foreach($byDate as &$bd){$bd['sales']=null;} unset($bd);
   foreach($byItem as &$bi){$bi['sales']=null;} unset($bi);
   foreach($byParty as &$bp2){$bp2['sales']=null;} unset($bp2);
 }
 bb_json_response(['ok'=>true,'range'=>$range,'orders'=>$count,'sales'=>$total,'average'=>$canTotal&&$count?round($total/$count,2):null,'by_branch'=>$byBranch,'by_payment'=>$byPay,'by_date'=>$byDate,'top_items'=>array_slice($byItem,0,10,true),'items_sold'=>$itemsSold,'party_wise'=>array_slice($byParty,0,10,true)]);
}
bb_json_response(['ok'=>false,'error'=>'Unknown action.'],400);
