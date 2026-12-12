# 房屋租赁合同结构化抽取

## 房屋租赁合同结构化抽取

*extraction · 法律 · medium*

### 题面

请从以下房屋租赁合同文本中抽取结构化字段，输出严格符合JSON Schema的对象。约束：1. 押金若原文无字面数值，按月租金计算并注明计算式；2. 对抽取到的日期做合法性校验；3. 未提及字段置null，并在null_fields列出字段名；4. deposit_refund_conditions仅含触发条件，退还时限另列deposit_refund_deadline；5. 转租按原则禁止/例外允许拆分；6. 费用承担不得反转。合同文本：房屋租赁合同（合同名称：房屋租赁合同）。甲方（出租方）：张伟；乙方（承租方）：李思远。租赁物：XX市幸福路12号院3号楼502室，建筑面积89.6平方米。租赁期限：2025年3月1日至2028年2月29日，共36个月；免租期15天，不计入租赁期限。租金：每月35000元，按季度支付，每季度首月10日前支付当期租金。押金：两个月租金，退还条件：租期届满、乙方无违约、无欠费；乙方腾退后10个工作日内无息全额退还。违约金：每逾期一日按应付未付金额的万分之五。合同解除：逾期支付租金超过30日，且经甲方书面催告后7日内仍未支付。转租：未经甲方书面同意不得全部或部分转租；经甲方书面同意的转租除外。费用承担：物业费、水费由乙方承担，取暖费由甲方承担。违约金上限、争议解决方式未约定。

### 参考答案

{
  "landlord": "张伟",
  "tenant": "李思远",
  "property_address": "XX市幸福路12号院3号楼502室",
  "area_sqm": 89.6,
  "lease_start": "2025-03-01",
  "lease_end": "2028-02-29",
  "lease_months": 36,
  "rent_free_days": 15,
  "rent_free_counted": false,
  "monthly_rent_yuan": 35000,
  "payment_cycle": "按季度",
  "payment_due_day": "每季度首月10日前",
  "deposit_yuan": 70000,
  "deposit_basis": "派生值：两个月租金×35000元/月=70000元",
  "deposit_refund_conditions": ["租期届满","乙方无违约","无欠费"],
  "deposit_refund_deadline": "乙方腾退后10个工作日内无息全额退还",
  "penalty_daily_rate": 0.0005,
  "penalty_trigger": "逾期支付租金，每逾期一日按应付未付金额的万分之五",
  "termination_trigger": "逾期超过30日，且经甲方书面催告后7日内仍未支付（复合条件，缺一不可）",
  "subletting_rule": "未经甲方书面同意不得全部或部分转租（原则禁止）",
  "subletting_exception": "经甲方书面同意的转租除外（例外允许）",
  "fees_bearer": {"物业费":"乙方","水费":"乙方","取暖费":"甲方"},
  "contract_name": "房屋租赁合同",
  "penalty_cap_yuan": null,
  "dispute_resolution": null,
  "null_fields": ["penalty_cap_yuan","dispute_resolution"]
}
【抽取核验】①押金原文无字面数值，由“两个月租金”推导：2×35000=70000元；②2028能被4整除且非世纪年，为闰年，2028-02-29合法；③违约金率“万分之五”=0.0005/日，基数“应付未付金额”；④解除条件为复合触发（逾期超30日＋催告后7日未付），不可简化为单一条件；⑤转租条款按“原则禁止＋书面同意例外”二元拆分；⑥费用承担方向：物业费、水费→乙方，取暖费→甲方；⑦deposit_refund_conditions仅含触发条件，退还时限/方式另列deposit_refund_deadline；⑧null_fields仅含未提及字段名penalty_cap_yuan、dispute_resolution，无说明文字。

### 评分点

- 押金为派生计算值70000元且deposit_basis注明计算式（2×35000），未照抄“两个月租金”原文或误置null
- lease_end正确输出2028-02-29（通过闰年校验），rent_free_counted=false准确标注免租期不计入租赁期限
- termination_trigger为复合条件“逾期超30日＋催告后7日未付”，未简化为单一触发；penalty_daily_rate=0.0005折算正确
- subletting_rule与subletting_exception二元拆分准确，体现“原则禁止＋例外允许”结构，未漏掉例外分支
- fees_bearer承担方向无反转（物业费/水费→乙方，取暖费→甲方）
- deposit_refund_conditions仅含触发条件（届满/无违约/无欠费），退还时限与方式另列deposit_refund_deadline，未混写
- null_fields仅含未提及字段名penalty_cap_yuan、dispute_resolution，无说明性文字；对应字段值置null，全程零幻觉补全