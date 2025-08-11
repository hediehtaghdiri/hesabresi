import React from 'react';
import { Union } from '../App';
import { 
  CheckCircle, 
  AlertCircle, 
  Download, 
  ExternalLink, 
  FileText,
  TrendingUp,
  Building,
  Users,
  DollarSign
} from 'lucide-react';

interface AuditResultsProps {
  union: Union;
}

const AuditResults: React.FC<AuditResultsProps> = ({ union }) => {
  const isAuditRequired = union.auditStatus === 'required';
  const financialData = union.financialData;

  if (!financialData) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">اطلاعات مالی در دسترس نیست</p>
      </div>
    );
  }

  const criteria = [
    {
      name: 'درآمد سالانه',
      value: financialData.annualRevenue,
      threshold: 5000000000,
      unit: 'ریال',
      icon: TrendingUp,
      met: financialData.annualRevenue > 5000000000
    },
    {
      name: 'کل دارایی‌ها',
      value: financialData.totalAssets,
      threshold: 3000000000,
      unit: 'ریال',
      icon: Building,
      met: financialData.totalAssets > 3000000000
    },
    {
      name: 'تعداد اعضا',
      value: financialData.memberCount,
      threshold: 500,
      unit: 'نفر',
      icon: Users,
      met: financialData.memberCount > 500
    },
    {
      name: 'حمایت مالی دولت',
      value: financialData.governmentSupport ? 'دارد' : 'ندارد',
      threshold: 'دارد',
      unit: '',
      icon: DollarSign,
      met: financialData.governmentSupport
    }
  ];

  const handleDownloadReport = () => {
    // In a real application, this would generate and download a PDF report
    const reportContent = `
گزارش ارزیابی تعهد حسابرسی رسمی
اتحادیه: ${union.name}
کد اتحادیه: ${union.code}
رئیس اتحادیه: ${union.headOfUnion}

نتیجه ارزیابی: ${isAuditRequired ? 'نیازمند حسابرسی رسمی' : 'نیازی به حسابرسی نیست'}

جزئیات ارزیابی:
- درآمد سالانه: ${financialData.annualRevenue.toLocaleString('fa-IR')} ریال (حد آستانه: ۵ میلیارد ریال)
- کل دارایی‌ها: ${financialData.totalAssets.toLocaleString('fa-IR')} ریال (حد آستانه: ۳ میلیارد ریال)
- تعداد اعضا: ${financialData.memberCount.toLocaleString('fa-IR')} نفر (حد آستانه: ۵۰۰ نفر)
- حمایت مالی دولت: ${financialData.governmentSupport ? 'دارد' : 'ندارد'}

تاریخ تولید گزارش: ${new Date().toLocaleDateString('fa-IR')}
    `;

    const blob = new Blob([reportContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `audit-report-${union.code}-${Date.now()}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleJAMRedirect = () => {
    // In a real application, this would redirect to the actual JAM system
    window.open('https://jam.mporg.ir', '_blank');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Result Header */}
      <div className={`rounded-lg p-6 ${
        isAuditRequired 
          ? 'bg-red-50/80 backdrop-blur-xl border border-red-200/50 shadow-2xl' 
          : 'bg-green-50/80 backdrop-blur-xl border border-green-200/50 shadow-2xl'
      }`}>
        <div className="flex items-center">
          {isAuditRequired ? (
            <AlertCircle className="h-8 w-8 text-red-500 ml-3" />
          ) : (
            <CheckCircle className="h-8 w-8 text-green-500 ml-3" />
          )}
          <div>
            <h1 className={`text-2xl font-bold ${
              isAuditRequired ? 'text-red-700' : 'text-green-700'
            }`}>
              {isAuditRequired ? 'اتحادیه شما نیازمند حسابرسی رسمی است' : 'اتحادیه شما نیازی به حسابرسی ندارد'}
            </h1>
            <p className={`mt-2 ${
              isAuditRequired ? 'text-red-600' : 'text-green-600'
            }`}>
              {isAuditRequired 
                ? 'بر اساس مقررات، اتحادیه شما باید تحت حسابرسی رسمی قرار گیرد.'
                : 'اتحادیه شما شرایط لازم برای حسابرسی اجباری را ندارد.'
              }
            </p>
          </div>
        </div>
      </div>

      {/* Criteria Analysis */}
      <div className="bg-white/20 backdrop-blur-xl border border-white/30 rounded-2xl shadow-2xl p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">تجزیه و تحلیل معیارها</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {criteria.map((criterion, index) => (
            <div key={index} className="bg-white/30 backdrop-blur-sm border border-white/40 rounded-2xl p-4 shadow-lg">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center">
                  <criterion.icon className="h-5 w-5 text-gray-600 ml-2" />
                  <h3 className="font-medium text-gray-900">{criterion.name}</h3>
                </div>
                <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                  criterion.met 
                    ? 'bg-red-100 text-red-700' 
                    : 'bg-green-100 text-green-700'
                }`}>
                  {criterion.met ? 'شرط برقرار' : 'شرط برقرار نیست'}
                </div>
              </div>
              
              <div className="space-y-2">
                <p className="text-sm text-gray-600">
                  مقدار فعلی: <span className="font-medium">
                    {typeof criterion.value === 'number' 
                      ? criterion.value.toLocaleString('fa-IR') 
                      : criterion.value
                    } {criterion.unit}
                  </span>
                </p>
                <p className="text-sm text-gray-600">
                  حد آستانه: <span className="font-medium">{
                    typeof criterion.threshold === 'number' 
                      ? criterion.threshold.toLocaleString('fa-IR') 
                      : criterion.threshold
                  } {criterion.unit}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="bg-white/20 backdrop-blur-xl border border-white/30 rounded-2xl shadow-2xl p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">اقدامات بعدی</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={handleDownloadReport}
            className="flex items-center justify-center px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-2xl hover:from-blue-600 hover:to-blue-700 transition-all duration-300 shadow-xl backdrop-blur-sm"
          >
            <Download className="h-5 w-5 ml-2" />
            دانلود گزارش کامل
          </button>
          
          {isAuditRequired && (
            <button
              onClick={handleJAMRedirect}
              className="flex items-center justify-center px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-2xl hover:from-green-600 hover:to-green-700 transition-all duration-300 shadow-xl backdrop-blur-sm"
            >
              <ExternalLink className="h-5 w-5 ml-2" />
              ورود به سامانه JAM
            </button>
          )}
        </div>

        {isAuditRequired && (
          <div className="mt-6 bg-yellow-50/80 backdrop-blur-xl border border-yellow-200/50 rounded-2xl p-4 shadow-lg">
            <div className="flex items-start">
              <AlertCircle className="h-5 w-5 text-yellow-500 mt-0.5 ml-2" />
              <div>
                <h3 className="font-medium text-yellow-800">توجه مهم</h3>
                <p className="text-sm text-yellow-700 mt-1">
                  با توجه به تحلیل انجام شده، اتحادیه شما موظف به انجام حسابرسی رسمی توسط حسابرس رسمی معتمد است. 
                  لطفاً برای ادامه فرآیند به سامانه JAM مراجعه کرده و اقدامات لازم را انجام دهید.
                </p>
              </div>
            </div>
          </div>
        )}

        {!isAuditRequired && (
          <div className="mt-6 bg-green-50/80 backdrop-blur-xl border border-green-200/50 rounded-2xl p-4 shadow-lg">
            <div className="flex items-start">
              <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 ml-2" />
              <div>
                <h3 className="font-medium text-green-800">تبریک</h3>
                <p className="text-sm text-green-700 mt-1">
                  اتحادیه شما در حال حاضر نیازی به حسابرسی رسمی ندارد. در صورت تغییر در شرایط مالی، 
                  مجدداً اسناد خود را بارگذاری و ارزیابی کنید.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Legal Information */}
      <div className="bg-white/30 backdrop-blur-xl border border-white/40 rounded-2xl p-6 shadow-2xl">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <FileText className="h-5 w-5 ml-2" />
          مبنای قانونی
        </h2>
        <div className="text-sm text-gray-700 space-y-2">
          <p>• قانون حسابداری ایران - ماده ۱۰۵</p>
          <p>• آیین‌نامه اجرایی حسابرسی رسمی</p>
          <p>• بخشنامه وزارت صنعت، معدن و تجارت شماره ۱۴۰۲/۸۵</p>
          <p>• استانداردهای حسابرسی ایران</p>
        </div>
      </div>
    </div>
  );
};

export default AuditResults;